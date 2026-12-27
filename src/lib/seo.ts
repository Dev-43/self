import type { SeedSiteSettings } from "@/data/seed";
import { resolveSafeUrl } from "@/lib/urls";

export function getSiteOrigin(): string {
  const resolved = resolveSafeUrl(process.env.NEXT_PUBLIC_SITE_URL)?.href;
  return (resolved ?? "http://localhost:3000").replace(/\/$/, "");
}

export function buildPersonJsonLd(
  settings: SeedSiteSettings,
  origin = getSiteOrigin(),
) {
  const sameAs = [
    resolveSafeUrl(settings.socials.github)?.href,
    resolveSafeUrl(settings.socials.linkedin)?.href,
  ].filter((url): url is string => Boolean(url));

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name,
    url: origin,
    description: settings.valueLine,
    jobTitle: "Agent Systems & Backend Engineer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressCountry: "IN",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "AISSMS Institute of Information Technology",
    },
    sameAs,
  };
}

/**
 * Serializes JSON-LD safely for inline <script type="application/ld+json">
 * by escaping `<` so `</script>` breakouts are impossible.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
