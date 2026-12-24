import { describe, expect, it } from "vitest";
import { STATUS_META } from "@/components/projects/StatusBadge";
import type { SeedProjectStatus } from "@/data/seed";
import { resolveSafeUrl } from "@/lib/urls";

const ALL_STATUSES: readonly SeedProjectStatus[] = [
  "Shipped",
  "Live",
  "Prototype",
  "HackathonEntry",
  "InProgress",
  "Learning",
  "Paused",
];

describe("T2.1 project card & status badge helpers", () => {
  it("defines label and tooltip legend copy for all 7 fixed statuses", () => {
    for (const status of ALL_STATUSES) {
      const meta = STATUS_META[status];
      expect(meta.label.length).toBeGreaterThan(0);
      expect(meta.description.length).toBeGreaterThan(10);
    }
  });

  it("rejects [BLANK] placeholders and dangerous URL schemes in project links", () => {
    expect(resolveSafeUrl("[BLANK: live URL]")).toBeNull();
    expect(resolveSafeUrl("javascript:alert(1)")).toBeNull();
    expect(resolveSafeUrl("data:text/html,<script>")).toBeNull();
    expect(resolveSafeUrl("//attacker.tld/x")).toBeNull();
    expect(resolveSafeUrl("/images/nexus.webp")).toBeNull();
    expect(
      resolveSafeUrl("/images/nexus.webp", { allowRelative: true }),
    ).toEqual({
      href: "/images/nexus.webp",
      isExternal: false,
    });
    expect(resolveSafeUrl("https://github.com/Dev-43/Nexus_")).toEqual({
      href: "https://github.com/Dev-43/Nexus_",
      isExternal: true,
    });
  });
});
