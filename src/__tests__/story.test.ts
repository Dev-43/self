import { describe, expect, it } from "vitest";
import { groupSkillsWithProjects } from "@/components/story/SkillsSection";
import {
  SEED_HACKATHONS,
  SEED_PROJECTS,
  SEED_SKILLS,
  SEED_TIMELINE,
} from "@/data/seed";
import { buildArcsTimeline } from "@/lib/timeline";

const PUB_PROJECTS = SEED_PROJECTS.filter((p) => p.published);
const PUB_HACKS = SEED_HACKATHONS.filter((h) => h.published);
const PUB_TIMELINE = SEED_TIMELINE.filter((t) => t.published);

describe("T4.2 Arcs timeline merge & chronological sort", () => {
  it("starts at 2024 education entry and expands to include all projects & hackathons when toggled", () => {
    const compact = buildArcsTimeline(
      PUB_TIMELINE,
      PUB_PROJECTS,
      PUB_HACKS,
      false,
    );
    const full = buildArcsTimeline(
      PUB_TIMELINE,
      PUB_PROJECTS,
      PUB_HACKS,
      true,
    );

    expect(compact[0].date).toContain("2024");
    expect(full.length).toBeGreaterThan(compact.length);
    expect(full.some((node) => node.kind === "hackathon")).toBe(true);
    expect(full.some((node) => node.kind === "leadership")).toBe(true);
  });

  it("groups all 5 resume skill domains and links proving projects without unpublished drafts", () => {
    const buckets = groupSkillsWithProjects(SEED_SKILLS, PUB_PROJECTS);
    expect(buckets.map((b) => b.group)).toEqual([
      "Languages",
      "AI",
      "Backend",
      "Frontend",
      "Security",
    ]);

    const aiGroup = buckets.find((b) => b.group === "AI");
    const langGraph = aiGroup?.items.find((s) => s.name === "LangGraph");
    expect(langGraph?.projects.map((p) => p.slug)).toEqual(["nexus"]);
  });
});
