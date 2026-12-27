import { describe, expect, it } from "vitest";
import { buildSectionPaletteTargets } from "@/components/delight/CommandPalette";
import {
  evaluateAchievementUnlock,
  MAX_ACHIEVEMENTS_PER_SESSION,
  parseStoredAchievements,
} from "@/lib/achievements";
import { formatResumeUpdatedLabel } from "@/lib/resume";

describe("Phase 7 delight helpers (⌘K palette, resume date, achievement toasts)", () => {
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

  it("suppresses achievement toasts in Recruiter View, under reduced motion, on duplicates, and past 3/session", () => {
    expect(parseStoredAchievements('["palette","unknown"]')).toEqual([
      "palette",
    ]);

    // Blocked in Recruiter View
    expect(
      evaluateAchievementUnlock({
        id: "palette",
        unlocked: [],
        sessionCount: 0,
        isRecruiterView: true,
        prefersReducedMotion: false,
      }).shouldShow,
    ).toBe(false);

    // Blocked under prefers-reduced-motion
    expect(
      evaluateAchievementUnlock({
        id: "palette",
        unlocked: [],
        sessionCount: 0,
        isRecruiterView: false,
        prefersReducedMotion: true,
      }).shouldShow,
    ).toBe(false);

    // Allowed in Lore mode + normal motion
    const first = evaluateAchievementUnlock({
      id: "palette",
      unlocked: [],
      sessionCount: 0,
      isRecruiterView: false,
      prefersReducedMotion: false,
    });
    expect(first.shouldShow).toBe(true);
    expect(first.nextSessionCount).toBe(1);

    // Duplicate ID blocked
    expect(
      evaluateAchievementUnlock({
        id: "palette",
        unlocked: first.nextUnlocked,
        sessionCount: 1,
        isRecruiterView: false,
        prefersReducedMotion: false,
      }).shouldShow,
    ).toBe(false);

    // Blocked once session cap (3) is reached
    expect(
      evaluateAchievementUnlock({
        id: "deep-scan",
        unlocked: ["palette", "dossier", "comms"],
        sessionCount: MAX_ACHIEVEMENTS_PER_SESSION,
        isRecruiterView: false,
        prefersReducedMotion: false,
      }).shouldShow,
    ).toBe(false);
  });
});
