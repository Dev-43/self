import crypto from "node:crypto";
import { constantTimeEqual, sha256 } from "./crypto";

export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const raw = crypto.randomBytes(4).toString("hex").toLowerCase();
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
  }
  return codes;
}

export function normalizeBackupCode(code: string): string {
  return code.trim().toLowerCase().replace(/[\s-]/g, "");
}

export function hashBackupCode(code: string): string {
  return sha256(`pf-backup:${normalizeBackupCode(code)}`);
}

export function hashBackupCodes(codes: readonly string[]): string[] {
  return codes.map(hashBackupCode);
}

/**
 * Constant-time single-use backup code verification & consumption.
 */
export function verifyAndConsumeBackupCode(
  inputCode: string,
  storedHashes: readonly string[],
): {
  valid: boolean;
  matchedHash: string | null;
  remainingHashes: string[];
} {
  const normalized = normalizeBackupCode(inputCode);
  if (normalized.length !== 8) {
    return {
      valid: false,
      matchedHash: null,
      remainingHashes: [...storedHashes],
    };
  }

  const candidateHash = hashBackupCode(normalized);
  let matchedIndex = -1;

  for (let i = 0; i < storedHashes.length; i += 1) {
    if (constantTimeEqual(candidateHash, storedHashes[i])) {
      matchedIndex = i;
    }
  }

  if (matchedIndex === -1) {
    return {
      valid: false,
      matchedHash: null,
      remainingHashes: [...storedHashes],
    };
  }

  return {
    valid: true,
    matchedHash: storedHashes[matchedIndex],
    remainingHashes: storedHashes.filter((_, idx) => idx !== matchedIndex),
  };
}
