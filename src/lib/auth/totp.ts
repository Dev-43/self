import { generateSecret, generateSync, generateURI, verifySync } from "otplib";
import * as QRCode from "qrcode";
import { decryptSecret, encryptSecret } from "./crypto";

export const TOTP_ISSUER = "Devesh Portfolio Admin";

export interface TotpSetupPayload {
  secret: string;
  otpauthUri: string;
  qrDataUrl: string;
}

export async function createTotpSetup(
  username: string,
): Promise<TotpSetupPayload> {
  const secret = generateSecret();
  const otpauthUri = generateURI({
    issuer: TOTP_ISSUER,
    label: username,
    secret,
  });

  const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
    margin: 2,
    width: 240,
    color: {
      dark: "#0B1120",
      light: "#FFFFFF",
    },
  });

  return {
    secret,
    otpauthUri,
    qrDataUrl,
  };
}

export function generateCurrentTotpCode(
  secret: string,
  epochSeconds?: number,
): string {
  return generateSync({
    secret,
    epoch: epochSeconds,
  });
}

export interface TotpVerificationOutcome {
  valid: boolean;
  timeStep: number | null;
}

/**
 * Verifies a 6-digit TOTP token with +-30s clock-skew tolerance and
 * single-use step replay protection (`afterTimeStep`).
 */
export function verifyPlainTotp(
  code: string,
  secret: string,
  lastUsedStep?: number | null,
  epochSeconds?: number,
): TotpVerificationOutcome {
  const cleaned = code.trim().replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleaned)) {
    return { valid: false, timeStep: null };
  }

  try {
    const result = verifySync({
      secret,
      token: cleaned,
      epochTolerance: 30,
      epoch: epochSeconds,
      afterTimeStep:
        typeof lastUsedStep === "number" && lastUsedStep >= 0
          ? lastUsedStep
          : undefined,
    });

    if (!result.valid) {
      return { valid: false, timeStep: null };
    }

    const step =
      "timeStep" in result && typeof result.timeStep === "number"
        ? result.timeStep
        : Math.floor((epochSeconds ?? Date.now() / 1000) / 30);

    return { valid: true, timeStep: step };
  } catch {
    return { valid: false, timeStep: null };
  }
}

export function verifyEncryptedTotp(
  code: string,
  encryptedSecret: string,
  lastUsedStep?: number | null,
): TotpVerificationOutcome {
  try {
    const plainSecret = decryptSecret(encryptedSecret);
    return verifyPlainTotp(code, plainSecret, lastUsedStep);
  } catch {
    return { valid: false, timeStep: null };
  }
}

export { decryptSecret, encryptSecret };
