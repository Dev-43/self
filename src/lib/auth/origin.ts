/**
 * Verifies that mutating POST/PUT/DELETE requests originate from the same host,
 * blocking cross-site request forgery (CSRF) even beyond SameSite=Strict cookies.
 */
export function verifySameOrigin(headers: Headers): boolean {
  const host = (
    headers.get("x-forwarded-host") ??
    headers.get("host") ??
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (!host) {
    return false;
  }

  const origin = headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  const referer = headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }

  return false;
}

export function extractRequestOrigin(headers: Headers): string | null {
  const origin = headers.get("origin");
  if (origin) return origin;

  const host = (
    headers.get("x-forwarded-host") ??
    headers.get("host") ??
    ""
  )
    .split(",")[0]
    .trim();
  if (!host) return null;

  const proto = (headers.get("x-forwarded-proto") ?? "http")
    .split(",")[0]
    .trim();
  return `${proto}://${host}`;
}
