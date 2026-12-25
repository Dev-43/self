import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "pf_admin";
export const CHALLENGE_COOKIE_NAME = "pf_webauthn_challenge";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours
const CHALLENGE_MAX_AGE_SECONDS = 60 * 5; // 5 minutes

export interface AdminSessionUser {
  userId: string;
  username: string;
}

interface SignedSessionPayload extends AdminSessionUser {
  iat: number;
  exp: number;
}

export type ChallengePurpose = "setup" | "login";

interface SignedChallengePayload {
  challenge: string;
  purpose: ChallengePurpose;
  exp: number;
}

function getAuthSecret(): string {
  const secret = (process.env.AUTH_SECRET ?? "").trim();
  if (secret.length < 16) {
    throw new Error("AUTH_SECRET must be at least 16 characters");
  }
  return secret;
}

function signHmacToken(payload: object): string {
  const secret = getAuthSecret();
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

function verifyHmacToken<T extends { exp: number }>(token: string): T | null {
  try {
    const secret = getAuthSecret();
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [payloadB64, providedSigB64] = parts;
    if (!payloadB64 || !providedSigB64) return null;

    const expectedSigBuf = crypto
      .createHmac("sha256", secret)
      .update(payloadB64)
      .digest();
    const providedSigBuf = Buffer.from(providedSigB64, "base64url");

    if (
      expectedSigBuf.length !== providedSigBuf.length ||
      !crypto.timingSafeEqual(expectedSigBuf, providedSigBuf)
    ) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as T;

    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      Date.now() / 1000 >= parsed.exp
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function signSession(user: AdminSessionUser): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SignedSessionPayload = {
    userId: user.userId,
    username: user.username,
    iat: nowSec,
    exp: nowSec + SESSION_MAX_AGE_SECONDS,
  };
  return signHmacToken(payload);
}

export function verifySession(token: string): AdminSessionUser | null {
  const parsed = verifyHmacToken<SignedSessionPayload>(token);
  if (
    !parsed ||
    typeof parsed.userId !== "string" ||
    typeof parsed.username !== "string" ||
    !parsed.userId ||
    !parsed.username
  ) {
    return null;
  }
  return {
    userId: parsed.userId,
    username: parsed.username,
  };
}

const ADMIN_COOKIE_BASE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/admin",
};

export async function setAdminSessionCookie(
  user: AdminSessionUser,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, signSession(user), {
    ...ADMIN_COOKIE_BASE,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    ...ADMIN_COOKIE_BASE,
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export function signChallengeToken(
  challenge: string,
  purpose: ChallengePurpose,
): string {
  const payload: SignedChallengePayload = {
    challenge,
    purpose,
    exp: Math.floor(Date.now() / 1000) + CHALLENGE_MAX_AGE_SECONDS,
  };
  return signHmacToken(payload);
}

export function verifyChallengeToken(
  token: string,
  expectedPurpose: ChallengePurpose,
): string | null {
  const parsed = verifyHmacToken<SignedChallengePayload>(token);
  if (
    !parsed ||
    parsed.purpose !== expectedPurpose ||
    typeof parsed.challenge !== "string" ||
    !parsed.challenge
  ) {
    return null;
  }
  return parsed.challenge;
}

export async function setWebAuthnChallengeCookie(
  challenge: string,
  purpose: ChallengePurpose,
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(
    CHALLENGE_COOKIE_NAME,
    signChallengeToken(challenge, purpose),
    {
      ...ADMIN_COOKIE_BASE,
      maxAge: CHALLENGE_MAX_AGE_SECONDS,
    },
  );
}

export async function consumeWebAuthnChallengeCookie(
  expectedPurpose: ChallengePurpose,
): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CHALLENGE_COOKIE_NAME)?.value;

  // Clear immediately on first read to prevent cookie reuse
  cookieStore.set(CHALLENGE_COOKIE_NAME, "", {
    ...ADMIN_COOKIE_BASE,
    maxAge: 0,
  });

  if (!token) return null;
  return verifyChallengeToken(token, expectedPurpose);
}
