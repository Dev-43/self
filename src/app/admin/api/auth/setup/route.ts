import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateBackupCodes,
  hashBackupCodes,
} from "@/lib/auth/backup-codes";
import { extractRequestOrigin, verifySameOrigin } from "@/lib/auth/origin";
import { consumeOneTimeValue } from "@/lib/auth/rate-limit";
import {
  consumeWebAuthnChallengeCookie,
  setAdminSessionCookie,
  setWebAuthnChallengeCookie,
} from "@/lib/auth/session";
import { getOrCreateAdminForSetup } from "@/lib/auth/setup";
import {
  createTotpSetup,
  encryptSecret,
  verifyEncryptedTotp,
} from "@/lib/auth/totp";
import {
  createAdminPasskeyRegistrationOptions,
  parseStoredPasskeys,
  verifyAdminPasskeyRegistration,
} from "@/lib/auth/webauthn";
import { db } from "@/lib/db";

const setupActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("passkey-options"),
    token: z.string().min(1),
  }),
  z.object({
    action: z.literal("passkey-verify"),
    token: z.string().min(1),
    label: z.string().max(48).optional(),
    response: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("totp-confirm"),
    token: z.string().min(1),
    code: z.string().min(6).max(10),
  }),
]);

export async function POST(request: Request) {
  if (!verifySameOrigin(request.headers)) {
    return NextResponse.json(
      { ok: false, error: "Invalid request origin" },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  const parsed = setupActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid request fields" },
      { status: 400 },
    );
  }

  const admin = await getOrCreateAdminForSetup(parsed.data.token);
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const requestOrigin = extractRequestOrigin(request.headers);

  if (parsed.data.action === "passkey-options") {
    const existingPasskeys = parseStoredPasskeys(admin.passkeys);
    const options = await createAdminPasskeyRegistrationOptions({
      user: { id: admin.id, username: admin.username },
      existingPasskeys,
      requestOrigin,
    });

    await setWebAuthnChallengeCookie(options.challenge, "setup");
    return NextResponse.json({ ok: true, options });
  }

  if (parsed.data.action === "passkey-verify") {
    const challenge = await consumeWebAuthnChallengeCookie("setup");
    if (!challenge) {
      return NextResponse.json(
        { ok: false, error: "Setup challenge expired. Try again." },
        { status: 400 },
      );
    }

    const freshNonce = await consumeOneTimeValue("webauthn-setup", challenge);
    if (!freshNonce) {
      return NextResponse.json(
        { ok: false, error: "Challenge already used." },
        { status: 400 },
      );
    }

    let verification: Awaited<
      ReturnType<typeof verifyAdminPasskeyRegistration>
    >;
    try {
      verification = await verifyAdminPasskeyRegistration({
        response: parsed.data.response as unknown as RegistrationResponseJSON,
        expectedChallenge: challenge,
        label: parsed.data.label ?? "Primary device",
        requestOrigin,
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: "Passkey verification failed." },
        { status: 400 },
      );
    }

    if (!verification.verified || !verification.credential) {
      return NextResponse.json(
        { ok: false, error: "Passkey verification rejected." },
        { status: 400 },
      );
    }

    const existingPasskeys = parseStoredPasskeys(admin.passkeys);
    const updatedPasskeys = [...existingPasskeys, verification.credential];

    const totp = await createTotpSetup(admin.username);
    const totpSecretEnc = encryptSecret(totp.secret);

    await db.adminUser.update({
      where: { id: admin.id },
      data: {
        passkeys: JSON.parse(JSON.stringify(updatedPasskeys)),
        totpSecretEnc,
      },
    });

    return NextResponse.json({
      ok: true,
      totp: {
        qrDataUrl: totp.qrDataUrl,
        secret: totp.secret,
      },
    });
  }

  // Step 3: totp-confirm -> generate 8 backup codes once & lock setup
  const passkeys = parseStoredPasskeys(admin.passkeys);
  if (passkeys.length === 0 || !admin.totpSecretEnc) {
    return NextResponse.json(
      { ok: false, error: "Complete passkey registration first." },
      { status: 400 },
    );
  }

  const totpCheck = verifyEncryptedTotp(
    parsed.data.code,
    admin.totpSecretEnc,
    admin.lastTotpStep,
  );
  if (!totpCheck.valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid TOTP verification code." },
      { status: 400 },
    );
  }

  const backupCodes = generateBackupCodes(8);
  const backupCodeHashes = hashBackupCodes(backupCodes);

  const locked = await db.adminUser.updateMany({
    where: {
      id: admin.id,
      setupCompletedAt: null,
    },
    data: {
      backupCodeHashes,
      lastTotpStep: totpCheck.timeStep,
      failedAttempts: 0,
      lockedUntil: null,
      setupCompletedAt: new Date(),
    },
  });

  if (locked.count !== 1) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  await setAdminSessionCookie({
    userId: admin.id,
    username: admin.username,
  });

  return NextResponse.json({
    ok: true,
    backupCodes,
  });
}
