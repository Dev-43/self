import { describe, expect, it } from "vitest";
import {
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  VIEW_STORAGE_KEY,
} from "@/components/shell/PreferencesProvider";
import { PUBLIC_SECTIONS } from "@/lib/sections";

describe("T0.4 layout shell & preferences", () => {
  it("provides both themed and plain-English labels for every public section", () => {
    expect(PUBLIC_SECTIONS.length).toBeGreaterThanOrEqual(7);
    for (const section of PUBLIC_SECTIONS) {
      expect(section.id.length).toBeGreaterThan(0);
      expect(section.themedLabel.length).toBeGreaterThan(0);
      expect(section.plainLabel.length).toBeGreaterThan(0);
    }
  });

  it("strictly allow-lists localStorage theme and view values before paint", () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain(VIEW_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain('"light"?"light":"dark"');
    expect(THEME_INIT_SCRIPT).toContain('"recruiter"?"recruiter":"lore"');
  });
});
