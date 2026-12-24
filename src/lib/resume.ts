export interface ResolvedResumeLink {
  href: string;
  isExternal: boolean;
  isPlaceholder: boolean;
}

/**
 * Validates and normalizes the resume link from SiteSettings.
 * Rejects unsafe schemes (e.g. javascript:, data:) and falls back to #contact
 * while the resume URL is still a [BLANK: ...] placeholder.
 */
export function resolveResumeHref(rawUrl: string | null | undefined): ResolvedResumeLink {
  const trimmed = (rawUrl ?? "").trim();

  if (!trimmed || trimmed.startsWith("[BLANK")) {
    return {
      href: "#contact",
      isExternal: false,
      isPlaceholder: true,
    };
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return {
      href: trimmed,
      isExternal: false,
      isPlaceholder: false,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return {
        href: parsed.toString(),
        isExternal: true,
        isPlaceholder: false,
      };
    }
  } catch {
    // Fall through to safe anchor fallback
  }

  return {
    href: "#contact",
    isExternal: false,
    isPlaceholder: true,
  };
}
