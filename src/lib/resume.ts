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
