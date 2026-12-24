import { describe, expect, it } from "vitest";
import { SEED_PROJECTS } from "@/data/seed";
import {
  extractAvailableYears,
  filterAndSortProjects,
} from "@/lib/filter";

const PUBLISHED = SEED_PROJECTS.filter((p) => p.published);

describe("T2.5 project filter, search, and sort logic", () => {
  it("filters accurately across segmented category tabs", () => {
    const agents = filterAndSortProjects(PUBLISHED, { tab: "agents" });
    expect(agents.length).toBeGreaterThanOrEqual(3);
    expect(agents.every((p) => p.tags.includes("agents"))).toBe(true);

    const security = filterAndSortProjects(PUBLISHED, { tab: "security" });
    expect(security.map((p) => p.slug)).toContain("behaviorshield");
    expect(security.map((p) => p.slug)).toContain("securevault");

    const hackathon = filterAndSortProjects(PUBLISHED, { tab: "hackathon" });
    expect(
      hackathon.every(
        (p) =>
          p.tags.includes("hackathon") || p.status === "HackathonEntry",
      ),
    ).toBe(true);
  });

  it("combines status, year, and case-insensitive search across title/stack/summary", () => {
    const years = extractAvailableYears(PUBLISHED);
    expect(years).toContain("2026");

    const byYear = filterAndSortProjects(PUBLISHED, { year: "2026" });
    expect(byYear.map((p) => p.slug)).toEqual(["aerothon-2026"]);

    const byStack = filterAndSortProjects(PUBLISHED, { query: "langgraph" });
    expect(byStack.map((p) => p.slug)).toEqual(["nexus"]);

    const byStatus = filterAndSortProjects(PUBLISHED, {
      status: "Learning",
      query: "aes",
    });
    expect(byStatus.map((p) => p.slug)).toEqual(["securevault"]);
  });

  it("sorts by strength (sortWeight desc) by default and by newest date when requested", () => {
    const byStrength = filterAndSortProjects(PUBLISHED, { sort: "strength" });
    expect(byStrength[0].slug).toBe("nexus");
    expect(byStrength[0].sortWeight).toBeGreaterThanOrEqual(
      byStrength[byStrength.length - 1].sortWeight,
    );

    const byNewest = filterAndSortProjects(PUBLISHED, { sort: "newest" });
    // Aerothon has concrete 2026 date while others are [BLANK: startDate]
    expect(byNewest[0].slug).toBe("aerothon-2026");
  });
});
