import type { SeedGithubSnapshot } from "@/data/seed";

export const SEVEN_DAYS_MS = 7 * 86_400_000;

const syncDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatSyncedDateLabel(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "synced local snapshot";
  }
  const ms = Date.parse(isoDate);
  if (Number.isNaN(ms)) {
    return "synced local snapshot";
  }
  return `synced ${syncDateFormatter.format(new Date(ms))}`;
}

/**
 * Pure T3.4 freshness check:
 * Returns `synced <date>` when the snapshot is missing, unpopulated seed data,
 * or older than 7 days relative to `nowMs`. Returns `null` when fresh (<= 7d).
 */
export function resolveSignalSyncNotice(
  snapshot: Pick<
    SeedGithubSnapshot,
    "fetchedAt" | "totalYear" | "contributions"
  > | null,
  nowMs: number,
): string | null {
  if (!snapshot) {
    return "synced local snapshot";
  }

  const fetchedMs = Date.parse(snapshot.fetchedAt);
  if (Number.isNaN(fetchedMs)) {
    return "synced local snapshot";
  }

  const isUnpopulatedSeed =
    snapshot.contributions.length === 0 && snapshot.totalYear === 0;
  const isOlderThanSevenDays = nowMs - fetchedMs > SEVEN_DAYS_MS;

  if (isUnpopulatedSeed || isOlderThanSevenDays) {
    return formatSyncedDateLabel(snapshot.fetchedAt);
  }

  return null;
}
