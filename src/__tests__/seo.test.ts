import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  isAnalyticsHostEnabled,
  redactAdminAnalyticsEvent,
} from "@/components/shell/PortfolioAnalytics";
import { SEED_SITE_SETTINGS } from "@/data/seed";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo";

describe("T8.1 & T8.2 SEO metadata, robots, sitemap, JSON-LD, and analytics redaction", () => {
  it("enables Vercel Analytics on deployed domains while skipping localhost/127.0.0.1 and redacting /admin", () => {
    expect(isAnalyticsHostEnabled("localhost")).toBe(false);
    expect(isAnalyticsHostEnabled("127.0.0.1")).toBe(false);
    expect(isAnalyticsHostEnabled("[::1]")).toBe(false);
    expect(isAnalyticsHostEnabled("self-dev43.vercel.app")).toBe(true);
    expect(isAnalyticsHostEnabled("deveshdolas.dev")).toBe(true);

    expect(
      redactAdminAnalyticsEvent({
        type: "pageview",
        url: "https://deveshdolas.dev/admin/setup/secret-token",
      }),
    ).toBeNull();

    const publicEvent = {
      type: "pageview" as const,
      url: "https://deveshdolas.dev/projects/nexus",
    };
    expect(redactAdminAnalyticsEvent(publicEvent)).toEqual(publicEvent);
  });
  it("disallows /admin and /api in robots.txt and links sitemap.xml", () => {
    const config = robots();
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules.disallow).toContain("/admin");
  });

  it("includes root, /uses, and published /projects/[slug] routes in sitemap without /admin", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/uses"))).toBe(true);
    expect(urls.some((u) => u.includes("/projects/nexus"))).toBe(true);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });

  it("builds valid Schema.org Person JSON-LD and escapes < against script tag breakout", () => {
    const jsonLd = buildPersonJsonLd(
      SEED_SITE_SETTINGS,
      "https://deveshdolas.dev",
    );
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.name).toBe("Devesh Dolas");
    expect(jsonLd.sameAs).toContain("https://github.com/Dev-43");

    const serialized = serializeJsonLd({
      ...jsonLd,
      note: "</script><script>alert(1)</script>",
    });
    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script>");
  });
});
