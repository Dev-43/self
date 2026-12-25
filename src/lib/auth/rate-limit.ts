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
  const cutoff = new Date(now.getTime() - windowMs);

  const rows = await db.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimit" ("key", "count", "windowStart")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE
    SET
      "count" = CASE
        WHEN "RateLimit"."windowStart" <= ${cutoff} THEN 1
        ELSE "RateLimit"."count" + 1
      END,
      "windowStart" = CASE
        WHEN "RateLimit"."windowStart" <= ${cutoff} THEN ${now}
        ELSE "RateLimit"."windowStart"
      END
    RETURNING "count"
  `;

  const count = Number(rows[0]?.count ?? 1);
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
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
