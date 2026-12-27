import { describe, expect, it } from "vitest";
import { buildSectionPaletteTargets } from "@/components/delight/CommandPalette";

describe("Phase 7 delight helpers (⌘K palette)", () => {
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
});
