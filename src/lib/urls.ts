/**
 * Validates untrusted or placeholder URLs from database/seed records.
 * Rejects [BLANK: ...] placeholders, protocol-relative URLs (//...), and
 * dangerous schemes (javascript:, data:, vbscript:).
 */
export function resolveSafeUrl(
  rawUrl: string | null | undefined,
  options: { allowRelative?: boolean } = {},
): { href: string; isExternal: boolean } | null {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed || trimmed.startsWith("[BLANK")) {
    return null;
  }

  if (
    options.allowRelative &&
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//")
  ) {
    return { href: trimmed, isExternal: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { href: parsed.toString(), isExternal: true };
    }
  } catch {
    return null;
  }

  return null;
}
