import { describe, expect, it } from "vitest";
import { buildSectionPaletteTargets } from "@/components/delight/CommandPalette";
import { formatResumeUpdatedLabel } from "@/lib/resume";

describe("Phase 7 delight helpers (⌘K palette & resume updated date)", () => {
  it("builds hash targets on home and root-prefixed targets on sub-routes plus /uses", () => {
    const homeTargets = buildSectionPaletteTargets(true);
    expect(homeTargets[0].href).toBe("#hero");
    expect(homeTargets.at(-1)).toMatchObject({
      id: "route-uses",
      href: "/uses",
    });

    const subRouteTargets = buildSectionPaletteTargets(false);
    expect(subRouteTargets[0].href).toBe("/#hero");
    expect(subRouteTargets.at(-1)?.href).toBe("/uses");
  });

  it("formats valid resumeUpdatedAt ISO timestamps as updated <date> and ignores null/invalid", () => {
    expect(formatResumeUpdatedLabel(null)).toBeNull();
    expect(formatResumeUpdatedLabel("not-a-date")).toBeNull();
    expect(formatResumeUpdatedLabel("2026-12-27T00:00:00.000Z")).toBe(
      "updated Dec 27, 2026",
    );
  });
});
