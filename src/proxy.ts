import { type NextRequest, NextResponse } from "next/server";

const ADMIN_COOKIE_NAME = "pf_admin";

function decodeBase64UrlBytes(input: string): Uint8Array | null {
  try {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function verifyAdminCookieEdge(
  cookieValue: string | undefined,
  authSecret: string | undefined,
): Promise<{ userId: string; username: string } | null> {
  const secret = (authSecret ?? "").trim();
  if (!cookieValue || secret.length < 16) {
    return null;
  }

  const parts = cookieValue.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const sigBytes = decodeBase64UrlBytes(sigB64);
  const payloadBytes = decodeBase64UrlBytes(payloadB64);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      encoder.encode(payloadB64),
    );
    if (!valid) return null;

    const jsonText = new TextDecoder().decode(payloadBytes);
    const parsed = JSON.parse(jsonText) as {
      userId?: unknown;
      username?: unknown;
      exp?: unknown;
    };

    if (
      typeof parsed.userId !== "string" ||
      typeof parsed.username !== "string" ||
      typeof parsed.exp !== "number" ||
      Date.now() / 1000 >= parsed.exp
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      username: parsed.username,
    };
  } catch {
    return null;
  }
}

const PUBLIC_ADMIN_AUTH_APIS = new Set([
  "/admin/api/auth/setup",
  "/admin/api/auth/login",
  "/admin/api/auth/logout",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const isSetupRoute = /^\/admin\/setup\/[^/]+$/.test(pathname);
  const isPublicAuthApi = PUBLIC_ADMIN_AUTH_APIS.has(pathname);
  const isLoginPage = pathname === "/admin/login";

  const cookieVal = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminCookieEdge(
    cookieVal,
    process.env.AUTH_SECRET,
  );

  if (isLoginPage && session) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (isLoginPage || isSetupRoute || isPublicAuthApi) {
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/admin/api/")) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized" },
        { status: 401 },
      );
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
