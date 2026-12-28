import { describe, expect, it, vi } from "vitest";
import { buildMeshWeeks } from "@/components/signal/ContributionMesh";
import { isRepoCreatedRecently } from "@/components/signal/SignalBentoSection";
import { computeContributionStreak, parse } from "@/lib/github";
import { resolveSignalSyncNotice } from "@/lib/github-freshness";
import {
  pruneExpiredRateLimits,
  verifyCronBearer,
} from "@/lib/github-sync";

const FIXTURE_GRAPHQL_RESPONSE = {
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: 412,
          weeks: [
            {
              contributionDays: [
                { date: "2026-12-20", contributionCount: 0 },
                { date: "2026-12-21", contributionCount: 3 },
                { date: "2026-12-22", contributionCount: 5 },
              ],
            },
            {
              contributionDays: [
                { date: "2026-12-23", contributionCount: 2 },
                { date: "2026-12-24", contributionCount: 0 },
              ],
            },
          ],
        },
      },
      repositories: {
        nodes: [
          {
            id: "R_kgDONexus",
            name: "Nexus_",
            description: "9-node LangGraph adaptive learning platform",
            stargazerCount: 7,
            pushedAt: "2026-12-23T18:10:00Z",
            createdAt: "2026-10-01T10:00:00Z",
            url: "https://github.com/Dev-43/Nexus_",
            primaryLanguage: { name: "Python" },
          },
          {
            id: "R_kgDOForge",
            name: "forgetrail",
            description: null,
            stargazerCount: 3,
            pushedAt: "2026-12-19T12:00:00Z",
            createdAt: "2026-12-10T09:00:00Z",
            url: "https://github.com/Dev-43/forgetrail",
            primaryLanguage: null,
          },
          {
            id: "R_kgDOBadUrl",
            name: "evil",
            description: "should be dropped",
            stargazerCount: 0,
            pushedAt: "2026-12-19T12:00:00Z",
            createdAt: "2026-12-10T09:00:00Z",
            url: "javascript:alert(1)",
            primaryLanguage: null,
          },
        ],
      },
    },
  },
};

describe("T3.1 GitHub GraphQL pure parse() and streak calculation", () => {
  it("parses calendar days, active streak, and public repositories from fixture JSON", () => {
    const result = parse(FIXTURE_GRAPHQL_RESPONSE);

    expect(result.totalYear).toBe(412);
    expect(result.contributions).toHaveLength(5);
    // Dec 24 is 0 so far today, Dec 21..23 are > 0 => 3-day active streak
    expect(result.streak).toBe(3);

    expect(result.repos).toHaveLength(2);
    expect(result.repos[0]).toEqual({
      id: "R_kgDONexus",
      name: "Nexus_",
      description: "9-node LangGraph adaptive learning platform",
      language: "Python",
      stars: 7,
      pushedAt: "2026-12-23T18:10:00.000Z",
      createdAt: "2026-12-01T10:00:00.000Z".replace("-12-", "-10-"),
      url: "https://github.com/Dev-43/Nexus_",
    });
    expect(result.repos[1].language).toBeNull();
  });

  it("resets streak to 0 when both today and yesterday have 0 contributions", () => {
    expect(
      computeContributionStreak([
        { date: "2026-12-21", count: 4 },
        { date: "2026-12-22", count: 0 },
        { date: "2026-12-23", count: 0 },
      ]),
    ).toBe(0);
  });

  it("throws descriptive error when GraphQL payload contains errors", () => {
    expect(() =>
      parse({
        errors: [{ message: "Bad credentials" }],
      }),
    ).toThrow("Bad credentials");
  });

  it("enforces constant-time Bearer token authentication for /api/cron/github-sync", () => {
    expect(verifyCronBearer(null, "secret-123")).toBe(false);
    expect(verifyCronBearer("Bearer secret-123", "")).toBe(false);
    expect(verifyCronBearer("Basic secret-123", "secret-123")).toBe(false);
    expect(verifyCronBearer("Bearer wrong", "secret-123")).toBe(false);
    expect(verifyCronBearer("Bearer secret-123", "secret-123")).toBe(true);
  });

  it("prunes >7-day expired RateLimit windows while keeping permanent backup-code nonces", async () => {
    const mockDeleteMany = vi.fn().mockResolvedValue({ count: 14 });
    const now = new Date("2026-12-28T00:00:00.000Z");

    const count = await pruneExpiredRateLimits(
      now,
      mockDeleteMany as unknown as Parameters<typeof pruneExpiredRateLimits>[1],
    );
    expect(count).toBe(14);
    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: {
        windowStart: { lt: new Date("2026-12-21T00:00:00.000Z") },
        NOT: { key: { startsWith: "once:backup-code:" } },
      },
    });
  });

  it("builds a deterministic 52-week mesh and flags repos created < 30 days ago", () => {
    const emptyMesh = buildMeshWeeks([], "2026-12-24T00:00:00.000Z");
    expect(emptyMesh).toHaveLength(52);
    expect(emptyMesh[0]).toHaveLength(7);

    expect(
      isRepoCreatedRecently(
        "2026-12-10T00:00:00.000Z",
        "2026-12-24T00:00:00.000Z",
      ),
    ).toBe(true);
    expect(
      isRepoCreatedRecently(
        "2026-10-01T00:00:00.000Z",
        "2026-12-24T00:00:00.000Z",
      ),
    ).toBe(false);
  });

  it("returns muted synced <date> fallback label when snapshot is missing or > 7 days old", () => {
    const now = Date.parse("2026-12-24T12:00:00.000Z");

    expect(resolveSignalSyncNotice(null, now)).toBe("synced local snapshot");

    // Fresh (< 7 days) and populated -> no stale notice needed
    expect(
      resolveSignalSyncNotice(
        {
          fetchedAt: "2026-12-22T03:00:00.000Z",
          totalYear: 210,
          contributions: [{ date: "2026-12-21", count: 4 }],
        },
        now,
      ),
    ).toBeNull();

    // Older than 7 days -> muted "synced <date>"
    expect(
      resolveSignalSyncNotice(
        {
          fetchedAt: "2026-12-10T03:00:00.000Z",
          totalYear: 210,
          contributions: [{ date: "2026-12-09", count: 4 }],
        },
        now,
      ),
    ).toBe("synced Dec 10, 2026");
  });
});
