import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAndConsumeBackupCode } from "@/lib/auth/backup-codes";
import { constantTimeEqual } from "@/lib/auth/crypto";
import {
  GENERIC_AUTH_ERROR,
  GENERIC_RATE_ERROR,
  isAccountLocked,
  LOGIN_MAX_ATTEMPTS,
  LOGIN_WINDOW_MS,
} from "@/lib/auth/lockout";
import { extractRequestOrigin, verifySameOrigin } from "@/lib/auth/origin";
import {
  checkRateLimit,
  consumeOneTimeValue,
  hashClientIp,
} from "@/lib/auth/rate-limit";
import {
  consumeWebAuthnChallengeCookie,
  setAdminSessionCookie,
  setWebAuthnChallengeCookie,
} from "@/lib/auth/session";
import { verifyEncryptedTotp } from "@/lib/auth/totp";
import {
  createAdminPasskeyAuthOptions,
  parseStoredPasskeys,
  verifyAdminPasskeyAuth,
} from "@/lib/auth/webauthn";
import { db } from "@/lib/db";

const loginSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("passkey-options"),
  }),
  z.object({
    method: z.literal("passkey-verify"),
    response: z.record(z.string(), z.unknown()),
  }),
  z.object({
    method: z.literal("totp"),
    username: z.string().min(1).max(64),
    code: z.string().min(6).max(12),
  }),
  z.object({
    method: z.literal("backup"),
    username: z.string().min(1).max(64),
    code: z.string().min(8).max(16),
  }),
]);

async function recordFailure(adminId: string) {
  const now = new Date();
  const lockExpiresAt = new Date(now.getTime() + LOGIN_WINDOW_MS);

  await db.$executeRaw`
    UPDATE "AdminUser"
    SET
      "failedAttempts" = CASE
        WHEN "lockedUntil" IS NOT NULL AND "lockedUntil" <= ${now} THEN 1
        ELSE "failedAttempts" + 1
      END,
      "lockedUntil" = CASE
        WHEN "lockedUntil" IS NOT NULL AND "lockedUntil" > ${now} THEN "lockedUntil"
        WHEN (
          CASE
            WHEN "lockedUntil" IS NOT NULL AND "lockedUntil" <= ${now} THEN 1
            ELSE "failedAttempts" + 1
          END
        ) >= ${LOGIN_MAX_ATTEMPTS} THEN ${lockExpiresAt}
        ELSE NULL
      END,
      "updatedAt" = ${now}
    WHERE "id" = ${adminId}
  `;
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request.headers)) {
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 400 },
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 400 },
    );
  }

  const ipHash = hashClientIp(request.headers);
  const requestOrigin = extractRequestOrigin(request.headers);

  if (parsed.data.method === "passkey-options") {
    const optRate = await checkRateLimit({
      key: `login-opt:${ipHash}`,
      limit: 15,
      windowMs: LOGIN_WINDOW_MS,
    });
    if (!optRate.allowed) {
      return NextResponse.json(
        { ok: false, error: GENERIC_RATE_ERROR },
        { status: 429 },
      );
    }

    const admin = await db.adminUser.findFirst({
      orderBy: { createdAt: "asc" },
    });

    const passkeys =
      admin && admin.setupCompletedAt !== null
        ? parseStoredPasskeys(admin.passkeys)
        : [];

    const options = await createAdminPasskeyAuthOptions({
      passkeys,
      requestOrigin,
    });

    await setWebAuthnChallengeCookie(options.challenge, "login");
    return NextResponse.json({ ok: true, options });
  }

  // Enforce 5 attempts per 15 min per IP on all credential verification endpoints
  const ipRate = await checkRateLimit({
    key: `login-verify:${ipHash}`,
    limit: LOGIN_MAX_ATTEMPTS,
    windowMs: LOGIN_WINDOW_MS,
  });
  if (!ipRate.allowed) {
    return NextResponse.json(
      { ok: false, error: GENERIC_RATE_ERROR },
      { status: 429 },
    );
  }

  const admin = await db.adminUser.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (!admin || admin.setupCompletedAt === null) {
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 401 },
    );
  }

  if (isAccountLocked(admin.lockedUntil)) {
    return NextResponse.json(
      { ok: false, error: GENERIC_RATE_ERROR },
      { status: 429 },
    );
  }

  if (parsed.data.method === "passkey-verify") {
    const challenge = await consumeWebAuthnChallengeCookie("login");
    if (!challenge) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    const freshNonce = await consumeOneTimeValue("webauthn-login", challenge);
    if (!freshNonce) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    const passkeys = parseStoredPasskeys(admin.passkeys);
    let outcome: Awaited<ReturnType<typeof verifyAdminPasskeyAuth>>;
    try {
      outcome = await verifyAdminPasskeyAuth({
        response: parsed.data.response as unknown as AuthenticationResponseJSON,
        expectedChallenge: challenge,
        passkeys,
        requestOrigin,
      });
    } catch {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    if (!outcome.verified || !outcome.credentialId) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    const updatedPasskeys = passkeys.map((cred) =>
      cred.id === outcome.credentialId
        ? { ...cred, counter: outcome.newCounter }
        : cred,
    );

    await db.adminUser.update({
      where: { id: admin.id },
      data: {
        passkeys: JSON.parse(JSON.stringify(updatedPasskeys)),
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    await setAdminSessionCookie({
      userId: admin.id,
      username: admin.username,
    });

    return NextResponse.json({ ok: true });
  }

  // Shared constant-time username check for TOTP & backup code methods
  const usernameMatches = constantTimeEqual(
    parsed.data.username.trim(),
    admin.username,
  );

  if (parsed.data.method === "totp") {
    if (!usernameMatches || !admin.totpSecretEnc) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    const totpOutcome = verifyEncryptedTotp(
      parsed.data.code,
      admin.totpSecretEnc,
      admin.lastTotpStep,
    );

    if (!totpOutcome.valid || totpOutcome.timeStep === null) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    // Atomic step update guarantees each TOTP step is accepted at most once
    const updated = await db.adminUser.updateMany({
      where: {
        id: admin.id,
        OR: [
          { lastTotpStep: null },
          { lastTotpStep: { lt: totpOutcome.timeStep } },
        ],
      },
      data: {
        lastTotpStep: totpOutcome.timeStep,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    if (updated.count !== 1) {
      await recordFailure(admin.id);
      return NextResponse.json(
        { ok: false, error: GENERIC_AUTH_ERROR },
        { status: 401 },
      );
    }

    await setAdminSessionCookie({
      userId: admin.id,
      username: admin.username,
    });

    return NextResponse.json({ ok: true });
  }

  // Backup code login
  if (!usernameMatches) {
    await recordFailure(admin.id);
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 401 },
    );
  }

  const backupCheck = verifyAndConsumeBackupCode(
    parsed.data.code,
    admin.backupCodeHashes,
  );

  if (!backupCheck.valid || !backupCheck.matchedHash) {
    await recordFailure(admin.id);
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 401 },
    );
  }

  const freshBackup = await consumeOneTimeValue(
    "backup-code",
    `${admin.id}:${backupCheck.matchedHash}`,
  );
  if (!freshBackup) {
    await recordFailure(admin.id);
    return NextResponse.json(
      { ok: false, error: GENERIC_AUTH_ERROR },
      { status: 401 },
    );
  }

  await db.adminUser.update({
    where: { id: admin.id },
    data: {
      backupCodeHashes: backupCheck.remainingHashes,
      failedAttempts: 0,
      lockedUntil: null,
    },
  });

  await setAdminSessionCookie({
    userId: admin.id,
    username: admin.username,
  });

  return NextResponse.json({ ok: true });
}
