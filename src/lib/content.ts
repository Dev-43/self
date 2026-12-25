import type {
  GithubRepo,
  GithubSnapshot,
  Hackathon,
  Project,
  SiteSettings,
  Skill,
  TimelineItem,
  Writeup,
} from "@prisma/client";
import { unstable_cache } from "next/cache";
import {
  SEED_GITHUB_SNAPSHOT,
  SEED_HACKATHONS,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_TIMELINE,
  SEED_WRITEUPS,
  type SeedGithubSnapshot,
  type SeedHackathon,
  type SeedProject,
  type SeedSiteSettings,
  type SeedSkill,
  type SeedTimelineItem,
  type SeedWriteup,
} from "@/data/seed";
import { db } from "@/lib/db";

export const CACHE_TAGS = {
  settings: "settings",
  projects: "projects",
  hackathons: "hackathons",
  timeline: "timeline",
  skills: "skills",
  writeups: "writeups",
  github: "github",
} as const;

const DEFAULT_REVALIDATE_SECONDS = 3600;

export interface PublicGithubRepo {
  id: string;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  createdAt: string;
  url: string;
  promotedProjectId: string | null;
}

export interface GithubSignalData {
  snapshot: SeedGithubSnapshot;
  repos: PublicGithubRepo[];
}

export interface ContentDbClient {
  siteSettings: {
    findUnique: (args: { where: { id: string } }) => Promise<SiteSettings | null>;
  };
  project: {
    findMany: (args: {
      where: { published: boolean };
      orderBy: Array<{ sortWeight?: "asc" | "desc"; title?: "asc" | "desc" }>;
    }) => Promise<Project[]>;
    findFirst: (args: {
      where: { slug: string; published: boolean };
    }) => Promise<Project | null>;
    count: () => Promise<number>;
  };
  hackathon: {
    findMany: (args: {
      where: { published: boolean };
    }) => Promise<Hackathon[]>;
    count: () => Promise<number>;
  };
  timelineItem: {
    findMany: (args: {
      where: { published: boolean };
    }) => Promise<TimelineItem[]>;
    count: () => Promise<number>;
  };
  skill: {
    findMany: () => Promise<Skill[]>;
  };
  writeup: {
    findMany: (args: {
      where: { published: boolean };
      orderBy: { order: "asc" | "desc" };
    }) => Promise<Writeup[]>;
  };
  githubSnapshot: {
    findUnique: (args: { where: { id: string } }) => Promise<GithubSnapshot | null>;
  };
  githubRepo: {
    findMany: (args: {
      where: { hidden: boolean };
      orderBy: { pushedAt: "asc" | "desc" };
    }) => Promise<GithubRepo[]>;
  };
}

export type CacheWrapper = <TArgs extends unknown[], TResult>(
  cb: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: { tags: string[]; revalidate?: number },
) => (...args: TArgs) => Promise<TResult>;

const defaultCacheWrapper: CacheWrapper = (cb, keyParts, options) => {
  const cached = unstable_cache(cb, keyParts, options);
  return async (...args) => {
    try {
      return await cached(...args);
    } catch (error) {
      // Fallback when executed outside Next.js incrementalCache context (e.g. CLI/Vitest)
      if (
        error instanceof Error &&
        error.message.includes("incrementalCache")
      ) {
        return cb(...args);
      }
      throw error;
    }
  };
};

function mapSiteSettings(row: SiteSettings): SeedSiteSettings {
  const rawSocials =
    row.socials && typeof row.socials === "object" && !Array.isArray(row.socials)
      ? (row.socials as Record<string, unknown>)
      : {};

  return {
    id: "singleton",
    name: row.name,
    classLine: row.classLine,
    valueLine: row.valueLine,
    location: row.location,
    openTo: row.openTo,
    availability: row.availability,
    nowBuilding: row.nowBuilding,
    nowLearning: row.nowLearning,
    resumeUrl: row.resumeUrl,
    resumeUpdatedAt: row.resumeUpdatedAt ? row.resumeUpdatedAt.toISOString() : null,
    socials: {
      github:
        typeof rawSocials.github === "string"
          ? rawSocials.github
          : SEED_SITE_SETTINGS.socials.github,
      linkedin:
        typeof rawSocials.linkedin === "string"
          ? rawSocials.linkedin
          : SEED_SITE_SETTINGS.socials.linkedin,
      email:
        typeof rawSocials.email === "string"
          ? rawSocials.email
          : SEED_SITE_SETTINGS.socials.email,
    },
  };
}

export function mapProject(row: Project): SeedProject {
  const versions =
    row.versions &&
    typeof row.versions === "object" &&
    !Array.isArray(row.versions)
      ? (row.versions as Record<string, string>)
      : null;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    tier: row.tier,
    status: row.status,
    startDate: row.startDate,
    endDate: row.endDate,
    tags: row.tags,
    summary: row.summary,
    problem: row.problem,
    approach: row.approach,
    result: row.result,
    stack: row.stack,
    sourceUrl: row.sourceUrl,
    liveUrl: row.liveUrl,
    demoUrl: row.demoUrl,
    metric: row.metric,
    versions,
    trace: row.trace ?? null,
    dossierMd: row.dossierMd,
    images: row.images,
    githubRepo: row.githubRepo,
    sortWeight: row.sortWeight,
    published: row.published,
  };
}

function mapHackathon(row: Hackathon): SeedHackathon {
  return {
    id: row.id,
    event: row.event,
    organiser: row.organiser,
    date: row.date,
    projectId: row.projectId,
    result: row.result,
    crew: row.crew,
    proofUrl: row.proofUrl,
    published: row.published,
  };
}

function mapTimelineItem(row: TimelineItem): SeedTimelineItem {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    kind: row.kind,
    body: row.body,
    published: row.published,
  };
}

function mapSkill(row: Skill): SeedSkill {
  return {
    id: row.id,
    name: row.name,
    group: row.group,
    projectIds: row.projectIds,
  };
}

function mapWriteup(row: Writeup): SeedWriteup {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    bodyMd: row.bodyMd,
    published: row.published,
    order: row.order,
  };
}

function mapGithubRepo(row: GithubRepo): PublicGithubRepo {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    language: row.language,
    stars: row.stars,
    pushedAt: row.pushedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    url: row.url,
    promotedProjectId: row.promotedProjectId,
  };
}

function seedPublishedProjects(): SeedProject[] {
  return SEED_PROJECTS.filter((project) => project.published).sort(
    (a, b) => b.sortWeight - a.sortWeight,
  );
}

export function createContentService(
  client: ContentDbClient = db,
  cacheWrap: CacheWrapper = defaultCacheWrapper,
) {
  const fetchSettings = cacheWrap(
    async (): Promise<SeedSiteSettings> => {
      const row = await client.siteSettings.findUnique({
        where: { id: "singleton" },
      });
      if (!row) {
        throw new Error("SiteSettings singleton not seeded");
      }
      return mapSiteSettings(row);
    },
    ["content:site-settings"],
    { tags: [CACHE_TAGS.settings], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchPublishedProjects = cacheWrap(
    async (): Promise<SeedProject[]> => {
      const rows = await client.project.findMany({
        where: { published: true },
        orderBy: [{ sortWeight: "desc" }, { title: "asc" }],
      });
      if (rows.length === 0 && (await client.project.count()) === 0) {
        throw new Error("Projects table not seeded");
      }
      return rows.map(mapProject);
    },
    ["content:published-projects"],
    { tags: [CACHE_TAGS.projects], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchProjectBySlug = cacheWrap(
    async (slug: string): Promise<SeedProject | null> => {
      const row = await client.project.findFirst({
        where: { slug, published: true },
      });
      return row ? mapProject(row) : null;
    },
    ["content:project-by-slug"],
    { tags: [CACHE_TAGS.projects], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchPublishedHackathons = cacheWrap(
    async (): Promise<SeedHackathon[]> => {
      const rows = await client.hackathon.findMany({
        where: { published: true },
      });
      if (rows.length === 0 && (await client.hackathon.count()) === 0) {
        throw new Error("Hackathons table not seeded");
      }
      return rows.map(mapHackathon);
    },
    ["content:published-hackathons"],
    { tags: [CACHE_TAGS.hackathons], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchPublishedTimeline = cacheWrap(
    async (): Promise<SeedTimelineItem[]> => {
      const rows = await client.timelineItem.findMany({
        where: { published: true },
      });
      if (rows.length === 0 && (await client.timelineItem.count()) === 0) {
        throw new Error("Timeline table not seeded");
      }
      return rows.map(mapTimelineItem);
    },
    ["content:published-timeline"],
    { tags: [CACHE_TAGS.timeline], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchSkills = cacheWrap(
    async (): Promise<SeedSkill[]> => {
      const rows = await client.skill.findMany();
      if (rows.length === 0) {
        throw new Error("Skills table not seeded");
      }
      return rows.map(mapSkill);
    },
    ["content:skills"],
    { tags: [CACHE_TAGS.skills], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchPublishedWriteups = cacheWrap(
    async (): Promise<SeedWriteup[]> => {
      const rows = await client.writeup.findMany({
        where: { published: true },
        orderBy: { order: "asc" },
      });
      return rows.map(mapWriteup);
    },
    ["content:published-writeups"],
    { tags: [CACHE_TAGS.writeups], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  const fetchGithubSignal = cacheWrap(
    async (): Promise<GithubSignalData> => {
      const [snapshotRow, repoRows] = await Promise.all([
        client.githubSnapshot.findUnique({ where: { id: "singleton" } }),
        client.githubRepo.findMany({
          where: { hidden: false },
          orderBy: { pushedAt: "desc" },
        }),
      ]);

      const contributions = Array.isArray(snapshotRow?.contributions)
        ? (snapshotRow.contributions as Array<{ date: string; count: number }>)
        : SEED_GITHUB_SNAPSHOT.contributions;

      const snapshot: SeedGithubSnapshot = snapshotRow
        ? {
            id: "singleton",
            contributions,
            totalYear: snapshotRow.totalYear,
            streak: snapshotRow.streak,
            fetchedAt: snapshotRow.fetchedAt.toISOString(),
          }
        : SEED_GITHUB_SNAPSHOT;

      return {
        snapshot,
        repos: repoRows.map(mapGithubRepo),
      };
    },
    ["content:github-signal"],
    { tags: [CACHE_TAGS.github], revalidate: DEFAULT_REVALIDATE_SECONDS },
  );

  return {
    async getSiteSettings(): Promise<SeedSiteSettings> {
      try {
        return await fetchSettings();
      } catch {
        return SEED_SITE_SETTINGS;
      }
    },

    async getPublishedProjects(): Promise<SeedProject[]> {
      try {
        return await fetchPublishedProjects();
      } catch {
        return seedPublishedProjects();
      }
    },

    async getFlagshipProjects(): Promise<SeedProject[]> {
      const projects = await this.getPublishedProjects();
      return projects.filter((project) => project.tier === "flagship");
    },

    async getProjectBySlug(slug: string): Promise<SeedProject | null> {
      try {
        return await fetchProjectBySlug(slug);
      } catch {
        return (
          SEED_PROJECTS.find(
            (project) => project.slug === slug && project.published,
          ) ?? null
        );
      }
    },

    async getPublishedHackathons(): Promise<SeedHackathon[]> {
      try {
        return await fetchPublishedHackathons();
      } catch {
        return SEED_HACKATHONS.filter((hackathon) => hackathon.published);
      }
    },

    async getPublishedTimeline(): Promise<SeedTimelineItem[]> {
      try {
        return await fetchPublishedTimeline();
      } catch {
        return SEED_TIMELINE.filter((item) => item.published);
      }
    },

    async getSkills(): Promise<SeedSkill[]> {
      try {
        return await fetchSkills();
      } catch {
        return SEED_SKILLS;
      }
    },

    async getPublishedWriteups(): Promise<SeedWriteup[]> {
      try {
        return await fetchPublishedWriteups();
      } catch {
        return SEED_WRITEUPS.filter((writeup) => writeup.published).sort(
          (a, b) => a.order - b.order,
        );
      }
    },

    async getGithubSignal(): Promise<GithubSignalData> {
      try {
        return await fetchGithubSignal();
      } catch {
        return {
          snapshot: SEED_GITHUB_SNAPSHOT,
          repos: [],
        };
      }
    },
  };
}

const content = createContentService();

export const getSiteSettings = () => content.getSiteSettings();
export const getPublishedProjects = () => content.getPublishedProjects();
export const getFlagshipProjects = () => content.getFlagshipProjects();
export const getProjectBySlug = (slug: string) => content.getProjectBySlug(slug);
export const getPublishedHackathons = () => content.getPublishedHackathons();
export const getPublishedTimeline = () => content.getPublishedTimeline();
export const getSkills = () => content.getSkills();
export const getPublishedWriteups = () => content.getPublishedWriteups();
export const getGithubSignal = () => content.getGithubSignal();
