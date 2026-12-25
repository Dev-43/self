import { db } from "@/lib/db";
import { sha256 } from "./crypto";

export function hashClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const realIp = headers.get("x-real-ip");
  const rawIp =
    forwarded?.split(",")[0]?.trim() || realIp?.trim() || "127.0.0.1";
  const salt = (process.env.AUTH_SECRET ?? "pf-ip-salt").slice(0, 16);
  return sha256(`${salt}:${rawIp}`);
}

export async function checkRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<{ allowed: boolean; remaining: number }> {
  const { key, limit, windowMs } = options;
  const now = new Date();

  const existing = await db.rateLimit.findUnique({ where: { key } });

  if (
    !existing ||
    now.getTime() - existing.windowStart.getTime() >= windowMs
  ) {
    await db.rateLimit.upsert({
      where: { key },
      update: { count: 1, windowStart: now },
      create: { key, count: 1, windowStart: now },
    });
    return { allowed: true, remaining: Math.max(0, limit - 1) };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  const updated = await db.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });

  return {
    allowed: updated.count <= limit,
    remaining: Math.max(0, limit - updated.count),
  };
}

/**
 * Atomically consumes a one-time challenge or nonce using the RateLimit primary key.
 * Returns false if the value was already used (race-free replay protection).
 */
export async function consumeOneTimeValue(
  namespace: string,
  value: string,
): Promise<boolean> {
  const key = `once:${namespace}:${sha256(value)}`;
  try {
    await db.rateLimit.create({
      data: {
        key,
        count: 1,
        windowStart: new Date(),
      },
    });
    return true;
  } catch {
    return false;
  }
}
