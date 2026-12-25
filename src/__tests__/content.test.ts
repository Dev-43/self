import { describe, expect, it, vi } from "vitest";
import {
  SEED_GITHUB_SNAPSHOT,
  SEED_HACKATHONS,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_TIMELINE,
} from "@/data/seed";
import {
  CACHE_TAGS,
  type CacheWrapper,
  type ContentDbClient,
  createContentService,
} from "@/lib/content";

function createFailingDbClient(): ContentDbClient {
  const fail = () => Promise.reject(new Error("Neon database unreachable"));
  return {
    siteSettings: { findUnique: fail },
    project: { findMany: fail, findFirst: fail, count: fail },
    hackathon: { findMany: fail, count: fail },
    timelineItem: { findMany: fail, count: fail },
    skill: { findMany: fail },
    writeup: { findMany: fail },
    githubSnapshot: { findUnique: fail },
    githubRepo: { findMany: fail },
  };
}

describe("T0.6 content data access layer & seed fallback", () => {
  it("registers expected cache tags on every cached getter", () => {
    const recordedTags: string[][] = [];
    const passthroughCache: CacheWrapper = (cb, _keyParts, options) => {
      recordedTags.push(options.tags);
      return cb;
    };

    createContentService(createFailingDbClient(), passthroughCache);

    const flatTags = new Set(recordedTags.flat());
    expect(flatTags).toEqual(
      new Set([
        CACHE_TAGS.settings,
        CACHE_TAGS.projects,
        CACHE_TAGS.hackathons,
        CACHE_TAGS.timeline,
        CACHE_TAGS.skills,
        CACHE_TAGS.writeups,
        CACHE_TAGS.github,
      ]),
    );
  });

  it("falls back to src/data/seed.ts across all getters when DB throws", async () => {
    const passthroughCache: CacheWrapper = (cb) => cb;
    const service = createContentService(
      createFailingDbClient(),
      passthroughCache,
    );

    const settings = await service.getSiteSettings();
    expect(settings).toEqual(SEED_SITE_SETTINGS);

    const projects = await service.getPublishedProjects();
    expect(projects.length).toBe(
      SEED_PROJECTS.filter((p) => p.published).length,
    );
    expect(projects.every((p) => p.published)).toBe(true);
    expect(projects[0].sortWeight).toBeGreaterThanOrEqual(
      projects[projects.length - 1].sortWeight,
    );

    const flagships = await service.getFlagshipProjects();
    expect(flagships.length).toBeGreaterThan(0);
    expect(flagships.every((p) => p.tier === "flagship" && p.published)).toBe(
      true,
    );

    const nexus = await service.getProjectBySlug("nexus");
    expect(nexus?.slug).toBe("nexus");

    const unpublishedCandidate = await service.getProjectBySlug("vismark");
    expect(unpublishedCandidate).toBeNull();

    const hackathons = await service.getPublishedHackathons();
    expect(hackathons).toEqual(SEED_HACKATHONS.filter((h) => h.published));

    const timeline = await service.getPublishedTimeline();
    expect(timeline).toEqual(SEED_TIMELINE.filter((t) => t.published));

    const skills = await service.getSkills();
    expect(skills).toEqual(SEED_SKILLS);

    const writeups = await service.getPublishedWriteups();
    expect(writeups).toEqual([]);

    const github = await service.getGithubSignal();
    expect(github).toEqual({
      snapshot: SEED_GITHUB_SNAPSHOT,
      repos: [],
    });
  });

  it("returns mapped DB data when database queries succeed", async () => {
    const passthroughCache: CacheWrapper = (cb) => cb;
    const mockDb = createFailingDbClient();
    mockDb.siteSettings.findUnique = vi.fn().mockResolvedValue({
      id: "singleton",
      name: "Devesh Dolas",
      classLine: "Agent Engineer",
      valueLine: "I build agentic AI and LLM systems end to end.",
      location: "Pune, India",
      openTo: "AI / backend engineering internship",
      availability: "Summer 2027",
      nowBuilding: "Portfolio HUD",
      nowLearning: "LangGraph",
      resumeUrl: "https://example.com/resume.pdf",
      resumeUpdatedAt: new Date("2026-12-24T00:00:00.000Z"),
      socials: {
        github: "https://github.com/Dev-43",
        linkedin: "https://www.linkedin.com/in/devesh-dolas4353",
        email: "deveshdolas9@gmail.com",
      },
      updatedAt: new Date("2026-12-24T00:00:00.000Z"),
    });

    const service = createContentService(mockDb, passthroughCache);
    const settings = await service.getSiteSettings();

    expect(settings.classLine).toBe("Agent Engineer");
    expect(settings.resumeUpdatedAt).toBe("2026-12-24T00:00:00.000Z");
    expect(mockDb.siteSettings.findUnique).toHaveBeenCalledOnce();
  });

  it("falls back to seed arrays without caching empty state when tables are unseeded", async () => {
    const passthroughCache: CacheWrapper = (cb) => cb;
    const unseededDb: ContentDbClient = {
      siteSettings: { findUnique: () => Promise.resolve(null) },
      project: {
        findMany: () => Promise.resolve([]),
        findFirst: () => Promise.resolve(null),
        count: () => Promise.resolve(0),
      },
      hackathon: {
        findMany: () => Promise.resolve([]),
        count: () => Promise.resolve(0),
      },
      timelineItem: {
        findMany: () => Promise.resolve([]),
        count: () => Promise.resolve(0),
      },
      skill: { findMany: () => Promise.resolve([]) },
      writeup: { findMany: () => Promise.resolve([]) },
      githubSnapshot: { findUnique: () => Promise.resolve(null) },
      githubRepo: { findMany: () => Promise.resolve([]) },
    };

    const service = createContentService(unseededDb, passthroughCache);

    expect(await service.getSiteSettings()).toEqual(SEED_SITE_SETTINGS);
    expect((await service.getPublishedProjects()).length).toBeGreaterThan(0);
    expect((await service.getPublishedHackathons()).length).toBeGreaterThan(0);
    expect((await service.getPublishedTimeline()).length).toBeGreaterThan(0);
    expect((await service.getSkills()).length).toBeGreaterThan(0);
  });

  it("returns an empty array instead of resurrecting seed items when owner unpublishes all rows", async () => {
    const passthroughCache: CacheWrapper = (cb) => cb;
    const seededButUnpublishedDb: ContentDbClient = {
      ...createFailingDbClient(),
      project: {
        findMany: () => Promise.resolve([]),
        findFirst: () => Promise.resolve(null),
        count: () => Promise.resolve(3),
      },
      hackathon: {
        findMany: () => Promise.resolve([]),
        count: () => Promise.resolve(2),
      },
      timelineItem: {
        findMany: () => Promise.resolve([]),
        count: () => Promise.resolve(4),
      },
    };

    const service = createContentService(
      seededButUnpublishedDb,
      passthroughCache,
    );

    expect(await service.getPublishedProjects()).toEqual([]);
    expect(await service.getPublishedHackathons()).toEqual([]);
    expect(await service.getPublishedTimeline()).toEqual([]);
  });
});
