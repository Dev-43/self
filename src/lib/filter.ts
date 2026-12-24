import type { SeedProject, SeedProjectStatus } from "@/data/seed";

export type ProjectCategoryTab =
  | "all"
  | "agents"
  | "full-stack"
  | "security"
  | "hackathon";

export type ProjectSortMode = "strength" | "newest";

export interface ProjectFilterCriteria {
  tab: ProjectCategoryTab;
  status: SeedProjectStatus | "all";
  year: string;
  query: string;
  sort: ProjectSortMode;
}

export const DEFAULT_PROJECT_FILTERS: ProjectFilterCriteria = {
  tab: "all",
  status: "all",
  year: "all",
  query: "",
  sort: "strength",
};

export const PROJECT_TABS: ReadonlyArray<{
  id: ProjectCategoryTab;
  label: string;
}> = [
  { id: "all", label: "All" },
  { id: "agents", label: "Agents" },
  { id: "full-stack", label: "Full-stack" },
  { id: "security", label: "Security" },
  { id: "hackathon", label: "Hackathon" },
];

export function extractProjectYear(startDate: string): string | null {
  const match = startDate.match(/\b(20\d{2})\b/);
  return match ? match[1] : null;
}

export function extractAvailableYears(
  projects: readonly Pick<SeedProject, "startDate">[],
): string[] {
  const years = new Set<string>();
  for (const project of projects) {
    const year = extractProjectYear(project.startDate);
    if (year) {
      years.add(year);
    }
  }
  return [...years].sort((a, b) => Number(b) - Number(a));
}

function parseDateSortKey(startDate: string): number {
  const trimmed = startDate.trim();
  if (!trimmed || trimmed.startsWith("[BLANK")) {
    return -1;
  }
  const ym = trimmed.match(/\b(20\d{2})(?:-(\d{1,2}))?\b/);
  if (!ym) {
    return -1;
  }
  const year = Number(ym[1]);
  const month = ym[2] ? Number(ym[2]) : 1;
  return year * 100 + month;
}

function matchesTab(project: SeedProject, tab: ProjectCategoryTab): boolean {
  if (tab === "all") return true;
  const normalizedTags = project.tags.map((t) => t.toLowerCase());
  if (tab === "hackathon") {
    return (
      normalizedTags.includes("hackathon") ||
      project.status === "HackathonEntry"
    );
  }
  return normalizedTags.includes(tab);
}

function matchesQuery(project: SeedProject, rawQuery: string): boolean {
  const needle = rawQuery.trim().toLowerCase();
  if (!needle) return true;

  const haystacks = [
    project.title,
    project.summary,
    project.metric ?? "",
    ...project.stack,
    ...project.tags,
  ];

  return haystacks.some((field) => field.toLowerCase().includes(needle));
}

export function filterAndSortProjects(
  projects: readonly SeedProject[],
  criteria: Partial<ProjectFilterCriteria> = {},
): SeedProject[] {
  const merged: ProjectFilterCriteria = {
    ...DEFAULT_PROJECT_FILTERS,
    ...criteria,
  };

  const filtered = projects.filter((project) => {
    if (!matchesTab(project, merged.tab)) return false;
    if (merged.status !== "all" && project.status !== merged.status) {
      return false;
    }
    if (merged.year !== "all") {
      if (extractProjectYear(project.startDate) !== merged.year) {
        return false;
      }
    }
    if (!matchesQuery(project, merged.query)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (merged.sort === "newest") {
      const dateDiff =
        parseDateSortKey(b.startDate) - parseDateSortKey(a.startDate);
      if (dateDiff !== 0) return dateDiff;
    }
    if (b.sortWeight !== a.sortWeight) {
      return b.sortWeight - a.sortWeight;
    }
    return a.title.localeCompare(b.title);
  });
}
