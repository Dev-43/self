import type { AdminUser } from "@prisma/client";
import { db } from "@/lib/db";
import { constantTimeEqual } from "./crypto";

export const DEFAULT_ADMIN_USERNAME = "devesh";

export function isValidSetupToken(
  providedToken: string,
  expectedToken = process.env.ADMIN_SETUP_TOKEN,
): boolean {
  const expected = (expectedToken ?? "").trim();
  const candidate = providedToken.trim();
  if (expected.length < 16 || candidate.length === 0) {
    return false;
  }
  return constantTimeEqual(candidate, expected);
}

export async function getOrCreateAdminForSetup(
  providedToken: string,
): Promise<AdminUser | null> {
  if (!isValidSetupToken(providedToken)) {
    return null;
  }

  const existing = await db.adminUser.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (existing) {
    if (existing.setupCompletedAt !== null) {
      return null;
    }
    return existing;
  }

  return db.adminUser.create({
    data: {
      username: DEFAULT_ADMIN_USERNAME,
      backupCodeHashes: [],
      passkeys: [],
    },
  });
}
