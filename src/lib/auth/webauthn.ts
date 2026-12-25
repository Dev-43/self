import {
  type AuthenticationResponseJSON,
  generateAuthenticationOptions,
  generateRegistrationOptions,
  type RegistrationResponseJSON,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";

export const WEBAUTHN_RP_NAME = "Devesh Portfolio Admin";

export interface StoredPasskeyCredential {
  id: string;
  publicKey: string; // base64url
  counter: number;
  transports?: string[];
  label?: string;
  createdAt: string;
}

export function parseStoredPasskeys(raw: unknown): StoredPasskeyCredential[] {
  if (!Array.isArray(raw)) return [];

  const list: StoredPasskeyCredential[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id === "string" &&
      rec.id.length > 0 &&
      typeof rec.publicKey === "string" &&
      rec.publicKey.length > 0 &&
      typeof rec.counter === "number"
    ) {
      list.push({
        id: rec.id,
        publicKey: rec.publicKey,
        counter: rec.counter,
        transports: Array.isArray(rec.transports)
          ? rec.transports.filter((t): t is string => typeof t === "string")
          : undefined,
        label: typeof rec.label === "string" ? rec.label : undefined,
        createdAt:
          typeof rec.createdAt === "string"
            ? rec.createdAt
            : new Date(0).toISOString(),
      });
    }
  }
  return list;
}

export function getRpConfig(requestOrigin?: string | null) {
  const configuredRpId = (process.env.WEBAUTHN_RP_ID ?? "").trim();
  const configuredOrigin = (process.env.WEBAUTHN_ORIGIN ?? "").trim();

  // In local development on localhost/127.0.0.1, adapt cleanly if env points to prod domain
  if (requestOrigin) {
    try {
      const parsed = new URL(requestOrigin);
      if (
        process.env.NODE_ENV !== "production" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
      ) {
        return {
          rpID: parsed.hostname,
          origin: parsed.origin,
          rpName: WEBAUTHN_RP_NAME,
        };
      }
    } catch {
      // Fall back to configured values
    }
  }

  return {
    rpID: configuredRpId || "localhost",
    origin: configuredOrigin || "http://localhost:3000",
    rpName: WEBAUTHN_RP_NAME,
  };
}

export async function createAdminPasskeyRegistrationOptions(options: {
  user: { id: string; username: string };
  existingPasskeys: readonly StoredPasskeyCredential[];
  requestOrigin?: string | null;
}) {
  const { rpID, rpName } = getRpConfig(options.requestOrigin);

  return generateRegistrationOptions({
    rpName,
    rpID,
    userID: new TextEncoder().encode(options.user.id),
    userName: options.user.username,
    userDisplayName: `${options.user.username} (Owner)`,
    attestationType: "none",
    excludeCredentials: options.existingPasskeys.map((cred) => ({
      id: cred.id,
      transports: cred.transports,
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "required",
    },
  });
}

export async function verifyAdminPasskeyRegistration(options: {
  response: RegistrationResponseJSON;
  expectedChallenge: string;
  label?: string;
  requestOrigin?: string | null;
}): Promise<{
  verified: boolean;
  credential: StoredPasskeyCredential | null;
}> {
  const { rpID, origin } = getRpConfig(options.requestOrigin);

  const verification = await verifyRegistrationResponse({
    response: options.response,
    expectedChallenge: options.expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return { verified: false, credential: null };
  }

  const { credential } = verification.registrationInfo;

  return {
    verified: true,
    credential: {
      id: credential.id,
      publicKey: Buffer.from(credential.publicKey).toString("base64url"),
      counter: credential.counter,
      transports: credential.transports ?? options.response.response.transports,
      label: options.label?.trim().slice(0, 48) || undefined,
      createdAt: new Date().toISOString(),
    },
  };
}

export async function createAdminPasskeyAuthOptions(options: {
  passkeys: readonly StoredPasskeyCredential[];
  requestOrigin?: string | null;
}) {
  const { rpID } = getRpConfig(options.requestOrigin);

  return generateAuthenticationOptions({
    rpID,
    userVerification: "required",
    allowCredentials:
      options.passkeys.length > 0
        ? options.passkeys.map((cred) => ({
            id: cred.id,
            transports: cred.transports,
          }))
        : undefined,
  });
}

export async function verifyAdminPasskeyAuth(options: {
  response: AuthenticationResponseJSON;
  expectedChallenge: string;
  passkeys: readonly StoredPasskeyCredential[];
  requestOrigin?: string | null;
}): Promise<{
  verified: boolean;
  credentialId: string | null;
  newCounter: number;
}> {
  const matched = options.passkeys.find(
    (cred) => cred.id === options.response.id,
  );
  if (!matched) {
    return { verified: false, credentialId: null, newCounter: 0 };
  }

  const { rpID, origin } = getRpConfig(options.requestOrigin);
  const publicKeyBytes = new Uint8Array(
    Buffer.from(matched.publicKey, "base64url"),
  );

  const verification = await verifyAuthenticationResponse({
    response: options.response,
    expectedChallenge: options.expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: {
      id: matched.id,
      publicKey: publicKeyBytes,
      counter: matched.counter,
      transports: matched.transports,
    },
  });

  if (!verification.verified) {
    return {
      verified: false,
      credentialId: matched.id,
      newCounter: matched.counter,
    };
  }

  return {
    verified: true,
    credentialId: matched.id,
    newCounter: verification.authenticationInfo.newCounter,
  };
}
