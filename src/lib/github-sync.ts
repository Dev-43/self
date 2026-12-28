import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/content";
import { db } from "@/lib/db";
import { fetchGithubSignal, type ParsedGithubSignal } from "@/lib/github";

/**
 * Constant-time check for `Authorization: Bearer <CRON_SECRET>`.
 * Fails closed when CRON_SECRET is missing or empty.
 */
export function verifyCronBearer(
  authorizationHeader: string | null,
  expectedSecret = process.env.CRON_SECRET,
): boolean {
  const secret = (expectedSecret ?? "").trim();
  if (!secret || !authorizationHeader) {
    return false;
  }

  const prefix = "Bearer ";
  if (!authorizationHeader.startsWith(prefix)) {
    return false;
  }

  const provided = authorizationHeader.slice(prefix.length).trim();
  if (!provided) {
    return false;
  }

  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

export interface GithubSyncResult {
  repoCount: number;
  totalYear: number;
  streak: number;
}

const RATE_LIMIT_RETENTION_MS = 7 * 86_400_000;

export async function pruneExpiredRateLimits(
  now = new Date(),
  deleteMany: typeof db.rateLimit.deleteMany = db.rateLimit.deleteMany.bind(
    db.rateLimit,
  ),
): Promise<number> {
  const cutoff = new Date(now.getTime() - RATE_LIMIT_RETENTION_MS);
  const deleted = await deleteMany({
    where: {
      windowStart: { lt: cutoff },
      NOT: {
        key: { startsWith: "once:backup-code:" },
      },
    },
  });
  return deleted.count;
}

export async function persistGithubSignal(
  signal: ParsedGithubSignal,
): Promise<GithubSyncResult> {
  const now = new Date();

  if (signal.repos.length > 0) {
    await db.$transaction(
      signal.repos.map((repo) =>
        db.githubRepo.upsert({
          where: { id: repo.id },
          // Preserve owner's `hidden` and `promotedProjectId` selections
          update: {
            name: repo.name,
            description: repo.description,
            language: repo.language,
            stars: repo.stars,
            pushedAt: new Date(repo.pushedAt),
            createdAt: new Date(repo.createdAt),
            url: repo.url,
          },
          create: {
            id: repo.id,
            name: repo.name,
            description: repo.description,
            language: repo.language,
            stars: repo.stars,
            pushedAt: new Date(repo.pushedAt),
            createdAt: new Date(repo.createdAt),
            url: repo.url,
            hidden: false,
            promotedProjectId: null,
          },
        }),
      ),
    );
  }

  const jsonContributions = signal.contributions.map((day) => ({
    date: day.date,
    count: day.count,
  }));

  await db.githubSnapshot.upsert({
    where: { id: "singleton" },
    update: {
      contributions: jsonContributions,
      totalYear: signal.totalYear,
      streak: signal.streak,
      fetchedAt: now,
    },
    create: {
      id: "singleton",
      contributions: jsonContributions,
      totalYear: signal.totalYear,
      streak: signal.streak,
      fetchedAt: now,
    },
  });

  await db.syncLog.create({
    data: {
      ok: true,
      note: `Synced ${signal.repos.length} repos (${signal.totalYear} contributions)`,
    },
  });

  await pruneExpiredRateLimits(now).catch(() => 0);

  revalidateTag(CACHE_TAGS.github, "max");

  return {
    repoCount: signal.repos.length,
    totalYear: signal.totalYear,
    streak: signal.streak,
  };
}

export async function runGithubSync(): Promise<GithubSyncResult> {
  try {
    const signal = await fetchGithubSignal();
    return await persistGithubSignal(signal);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message.slice(0, 200)
        : "Unknown GitHub sync error";
    try {
      await db.syncLog.create({
        data: {
          ok: false,
          note: message,
        },
      });
    } catch {
      // Ignore secondary logging failure when DB itself is unreachable
    }
    throw error;
  }
}
