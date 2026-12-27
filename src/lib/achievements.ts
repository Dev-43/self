export const ACHIEVEMENTS_STORAGE_KEY = "pf_achievements_v1";
export const MAX_ACHIEVEMENTS_PER_SESSION = 3;

export type AchievementId = "palette" | "dossier" | "comms" | "deep-scan";

export interface AchievementDef {
  id: AchievementId;
  title: string;
  detail: string;
}

export const ACHIEVEMENT_DEFS: Record<AchievementId, AchievementDef> = {
  palette: {
    id: "palette",
    title: "Command Link Online",
    detail: "Opened the ⌘K tactical palette.",
  },
  dossier: {
    id: "dossier",
    title: "Dossier Unsealed",
    detail: "Inspected a full system architecture case study.",
  },
  comms: {
    id: "comms",
    title: "Channel Locked",
    detail: "Copied direct comms or transmitted a message.",
  },
  "deep-scan": {
    id: "deep-scan",
    title: "Full-Spectrum Sweep",
    detail: "Traversed the complete engineering log.",
  },
};

export function parseStoredAchievements(raw: string | null): AchievementId[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AchievementId =>
        typeof item === "string" && item in ACHIEVEMENT_DEFS,
    );
  } catch {
    return [];
  }
}

export function evaluateAchievementUnlock(options: {
  id: AchievementId;
  unlocked: readonly AchievementId[];
  sessionCount: number;
  isRecruiterView: boolean;
  prefersReducedMotion: boolean;
}): {
  shouldShow: boolean;
  nextUnlocked: AchievementId[];
  nextSessionCount: number;
  achievement: AchievementDef | null;
} {
  const {
    id,
    unlocked,
    sessionCount,
    isRecruiterView,
    prefersReducedMotion,
  } = options;

  if (
    isRecruiterView ||
    prefersReducedMotion ||
    sessionCount >= MAX_ACHIEVEMENTS_PER_SESSION ||
    unlocked.includes(id)
  ) {
    return {
      shouldShow: false,
      nextUnlocked: [...unlocked],
      nextSessionCount: sessionCount,
      achievement: null,
    };
  }

  return {
    shouldShow: true,
    nextUnlocked: [...unlocked, id],
    nextSessionCount: sessionCount + 1,
    achievement: ACHIEVEMENT_DEFS[id],
  };
}
