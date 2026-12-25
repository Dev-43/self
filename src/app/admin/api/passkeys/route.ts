import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AdminAuthError, requireAdminApi } from "@/lib/auth/guard";
import { extractRequestOrigin } from "@/lib/auth/origin";
import { consumeOneTimeValue } from "@/lib/auth/rate-limit";
import {
  consumeWebAuthnChallengeCookie,
  setWebAuthnChallengeCookie,
} from "@/lib/auth/session";
import {
  createAdminPasskeyRegistrationOptions,
  parseStoredPasskeys,
  verifyAdminPasskeyRegistration,
} from "@/lib/auth/webauthn";
import { db } from "@/lib/db";

const passkeyMutationSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("register-options"),
  }),
  z.object({
    action: z.literal("register-verify"),
    label: z.string().max(48).optional(),
    response: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("remove"),
    credentialId: z.string().min(1),
  }),
]);

export async function POST(request: Request) {
  let admin: Awaited<ReturnType<typeof requireAdminApi>>;
  try {
    admin = await requireAdminApi(request);
  } catch (error) {
    const status = error instanceof AdminAuthError ? error.status : 401;
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON" },
      { status: 400 },
    );
  }

  const parsed = passkeyMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400 },
    );
  }

  const existing = parseStoredPasskeys(admin.passkeys);
  const requestOrigin = extractRequestOrigin(request.headers);

  if (parsed.data.action === "register-options") {
    const options = await createAdminPasskeyRegistrationOptions({
      user: { id: admin.id, username: admin.username },
      existingPasskeys: existing,
      requestOrigin,
    });
    await setWebAuthnChallengeCookie(options.challenge, "setup");
    return NextResponse.json({ ok: true, options });
  }

  if (parsed.data.action === "register-verify") {
    const challenge = await consumeWebAuthnChallengeCookie("setup");
    if (!challenge) {
      return NextResponse.json(
        { ok: false, error: "Challenge expired." },
        { status: 400 },
      );
    }

    const fresh = await consumeOneTimeValue("webauthn-add-passkey", challenge);
    if (!fresh) {
      return NextResponse.json(
        { ok: false, error: "Challenge already used." },
        { status: 400 },
      );
    }

    const verification = await verifyAdminPasskeyRegistration({
      response: parsed.data.response as unknown as RegistrationResponseJSON,
      expectedChallenge: challenge,
      label: parsed.data.label ?? `Device ${existing.length + 1}`,
      requestOrigin,
    });

    if (!verification.verified || !verification.credential) {
      return NextResponse.json(
        { ok: false, error: "Passkey verification failed." },
        { status: 400 },
      );
    }

    const updated = [...existing, verification.credential];
    await db.adminUser.update({
      where: { id: admin.id },
      data: {
        passkeys: JSON.parse(JSON.stringify(updated)),
      },
    });

    return NextResponse.json({ ok: true, count: updated.length });
  }

  // action === "remove": prevent deleting the last remaining passkey
  if (existing.length <= 1) {
    return NextResponse.json(
      { ok: false, error: "At least one passkey must remain registered." },
      { status: 400 },
    );
  }

  const { credentialId } = parsed.data;
  const remaining = existing.filter((cred) => cred.id !== credentialId);
  await db.adminUser.update({
    where: { id: admin.id },
    data: {
      passkeys: JSON.parse(JSON.stringify(remaining)),
    },
  });

  return NextResponse.json({ ok: true, count: remaining.length });
}
