import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, LOCKED_TOKENS } from "@/lib/contrast";

describe("T0.2 locked design tokens & WCAG AA contrast", () => {
  it("declares every locked hex token and recruiter view selector in globals.css", () => {
    const css = fs.readFileSync(
      path.resolve(process.cwd(), "src/app/globals.css"),
      "utf8",
    );

    for (const hex of Object.values(LOCKED_TOKENS.dark)) {
      expect(css).toContain(hex);
    }
    for (const hex of Object.values(LOCKED_TOKENS.light)) {
      expect(css).toContain(hex);
    }
    expect(css).toContain('[data-view="recruiter"]');
  });

  it("meets WCAG AA (>= 4.5:1) for all dark-theme body text and accents across all surfaces", () => {
    const t = LOCKED_TOKENS.dark;
    for (const bg of [t.bgCanvas, t.bgSurface, t.bgElevated]) {
      expect(contrastRatio(t.textPrimary, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.accentGold, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.accentBlue, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.statusError, bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(t.accentGoldFg, t.accentGold)).toBeGreaterThanOrEqual(4.5);
  });

  it("meets WCAG AA (>= 4.5:1) for light-theme body copy, CTAs, and card accents", () => {
    const t = LOCKED_TOKENS.light;
    // Body & muted copy pass >= 4.5:1 across all three archival-paper surfaces
    for (const bg of [t.bgCanvas, t.bgSurface, t.bgElevated]) {
      expect(contrastRatio(t.textPrimary, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
      // Non-text UI / focus rings / badges (>= 3:1 WCAG 1.4.11)
      expect(contrastRatio(t.accentBlue, bg)).toBeGreaterThanOrEqual(3.0);
      expect(contrastRatio(t.accentGold, bg)).toBeGreaterThanOrEqual(3.0);
    }
    // Accents on primary canvas/card surfaces & gold CTA foreground pass >= 4.5:1
    expect(contrastRatio(t.accentGold, t.bgCanvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.accentGold, t.bgSurface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.accentGoldFg, t.accentGold)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(t.statusError, t.bgSurface)).toBeGreaterThanOrEqual(4.5);
  });
});
