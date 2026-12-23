import { describe, expect, it } from "vitest";
import {
  SEED_HACKATHONS,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
  SEED_TIMELINE,
} from "@/data/seed";

describe("T0.5 resume seed integrity", () => {
  it("uses [BLANK: ...] placeholders for unconfirmed hero fields", () => {
    expect(SEED_SITE_SETTINGS.name).toBe("Devesh Dolas");
    expect(SEED_SITE_SETTINGS.classLine).toContain("[BLANK");
    expect(SEED_SITE_SETTINGS.availability).toContain("[BLANK");
    expect(SEED_SITE_SETTINGS.valueLine).toBe(
      "I build agentic AI and LLM systems end to end.",
    );
  });

  it("ensures every skill and hackathon project reference resolves to a seed project", () => {
    const projectIds = new Set(SEED_PROJECTS.map((p) => p.id));
    const slugs = new Set(SEED_PROJECTS.map((p) => p.slug));

    expect(slugs.size).toBe(SEED_PROJECTS.length);

    for (const skill of SEED_SKILLS) {
      for (const projectId of skill.projectIds) {
        expect(projectIds.has(projectId)).toBe(true);
      }
    }

    for (const hackathon of SEED_HACKATHONS) {
      if (hackathon.projectId !== null) {
        expect(projectIds.has(hackathon.projectId)).toBe(true);
      }
    }

    expect(SEED_TIMELINE.length).toBeGreaterThanOrEqual(4);
  });
});
