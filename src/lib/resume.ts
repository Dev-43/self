import { resolveSafeUrl } from "@/lib/urls";

export interface ResolvedResumeLink {
  href: string;
  isExternal: boolean;
  isPlaceholder: boolean;
}

export function resolveResumeHref(
  rawUrl: string | null | undefined,
): ResolvedResumeLink {
  const resolved = resolveSafeUrl(rawUrl, { allowRelative: true });
  if (!resolved) {
    return {
      href: "#contact",
      isExternal: false,
      isPlaceholder: true,
    };
  }

  return {
    href: resolved.href,
    isExternal: resolved.isExternal,
    isPlaceholder: false,
  };
}

export function formatResumeUpdatedLabel(
  isoDate: string | null | undefined,
): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;

  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);

  return `updated ${formatted}`;
}
