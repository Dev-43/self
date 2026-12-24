import type {
  SeedHackathon,
  SeedProject,
  SeedTimelineItem,
} from "@/data/seed";

export type ArcNodeKind =
  | "education"
  | "leadership"
  | "milestone"
  | "project"
  | "hackathon";

export interface ArcNode {
  id: string;
  date: string;
  sortKey: number;
  kind: ArcNodeKind;
  title: string;
  detail: string | null;
  href: string | null;
}

function computeChronologicalKey(rawDate: string): number {
  const trimmed = rawDate.trim();
  if (!trimmed) return 9999_00;

  if (/^present$/i.test(trimmed)) {
    return 2026_12;
  }

  const yearMatch = trimmed.match(/\b(20\d{2})(?:-(\d{1,2}))?/);
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    const month = yearMatch[2] ? Number(yearMatch[2]) : 6;
    return year * 100 + month;
  }

  // Undated [BLANK: ...] entries appear after dated 2024..2026 items
  return 2026_09;
}

export function buildArcsTimeline(
  timelineItems: readonly SeedTimelineItem[],
  projects: readonly SeedProject[],
  hackathons: readonly SeedHackathon[],
  showEverything: boolean,
): ArcNode[] {
  const nodes: ArcNode[] = [];

  for (const item of timelineItems) {
    nodes.push({
      id: `tl-${item.id}`,
      date: item.date,
      sortKey: computeChronologicalKey(item.date),
      kind: item.kind,
      title: item.title,
      detail: item.body,
      href: null,
    });
  }

  const includedProjects = showEverything
    ? projects
    : projects.filter((p) => p.tier === "flagship");

  for (const project of includedProjects) {
    nodes.push({
      id: `proj-${project.id}`,
      date: project.startDate,
      sortKey: computeChronologicalKey(project.startDate),
      kind: "project",
      title: project.title,
      detail: project.summary,
      href: `/projects/${project.slug}`,
    });
  }

  if (showEverything) {
    for (const hack of hackathons) {
      nodes.push({
        id: `hack-${hack.id}`,
        date: hack.date,
        sortKey: computeChronologicalKey(hack.date),
        kind: "hackathon",
        title: `${hack.event} (${hack.organiser})`,
        detail: hack.result,
        href: hack.proofUrl && !hack.proofUrl.startsWith("[BLANK")
          ? hack.proofUrl
          : null,
      });
    }
  }

  return nodes.sort((a, b) => {
    if (a.sortKey !== b.sortKey) {
      return a.sortKey - b.sortKey;
    }
    return a.title.localeCompare(b.title);
  });
}
