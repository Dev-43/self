"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/shell/PreferencesProvider";
import {
  type AchievementDef,
  type AchievementId,
  ACHIEVEMENTS_STORAGE_KEY,
  evaluateAchievementUnlock,
  parseStoredAchievements,
} from "@/lib/achievements";

export function AchievementToasts() {
  const pathname = usePathname();
  const { isRecruiterView } = usePreferences();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeToast, setActiveToast] = useState<AchievementDef | null>(null);
  const unlockedRef = useRef<AchievementId[]>([]);
  const sessionCountRef = useRef(0);
  const hydratedRef = useRef(false);
  const dismissTimerRef = useRef<number | null>(null);

  const trigger = useCallback(
    (id: AchievementId) => {
      if (!hydratedRef.current) return;

      const result = evaluateAchievementUnlock({
        id,
        unlocked: unlockedRef.current,
        sessionCount: sessionCountRef.current,
        isRecruiterView,
        prefersReducedMotion,
      });

      if (!result.shouldShow || !result.achievement) {
        return;
      }

      unlockedRef.current = result.nextUnlocked;
      sessionCountRef.current = result.nextSessionCount;

      try {
        window.localStorage.setItem(
          ACHIEVEMENTS_STORAGE_KEY,
          JSON.stringify(result.nextUnlocked),
        );
      } catch {
        // Ignore storage quota errors
      }

      setActiveToast(result.achievement);
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
      }
      dismissTimerRef.current = window.setTimeout(() => {
        setActiveToast(null);
      }, 3600);
    },
    [isRecruiterView, prefersReducedMotion],
  );

  useEffect(() => {
    try {
      unlockedRef.current = parseStoredAchievements(
        window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY),
      );
    } catch {
      unlockedRef.current = [];
    }
    hydratedRef.current = true;

    return () => {
      if (dismissTimerRef.current !== null) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (pathname?.startsWith("/projects/")) {
      const id = window.setTimeout(() => trigger("dossier"), 250);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [pathname, trigger]);

  useEffect(() => {
    if (isRecruiterView || prefersReducedMotion) {
      return undefined;
    }

    const onPalette = () => trigger("palette");
    const onComms = () => trigger("comms");

    window.addEventListener("pf:palette-opened", onPalette);
    window.addEventListener("pf:email-copied", onComms);
    window.addEventListener("pf:contact-sent", onComms);

    let observer: IntersectionObserver | null = null;
    const contactEl = document.getElementById("contact");
    if (contactEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            trigger("deep-scan");
          }
        },
        { threshold: 0.45 },
      );
      observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener("pf:palette-opened", onPalette);
      window.removeEventListener("pf:email-copied", onComms);
      window.removeEventListener("pf:contact-sent", onComms);
      observer?.disconnect();
    };
  }, [isRecruiterView, pathname, prefersReducedMotion, trigger]);

  if (isRecruiterView || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      data-lore-only
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-4 z-40 sm:left-6"
    >
      <AnimatePresence initial={false}>
        {activeToast ? (
          <motion.div
            key={activeToast.id}
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ type: "spring", duration: 0.3, bounce: 0 }}
            className="pointer-events-auto flex max-w-xs items-start gap-3 rounded-2xl border border-accent-gold/55 bg-surface/95 px-4 py-3 shadow-xl shadow-black/35 backdrop-blur-md"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] font-medium text-accent-gold">
                Achievement Unlocked
              </p>
              <p className="mt-0.5 text-sm font-medium text-primary">
                {activeToast.title}
              </p>
              <p className="mt-0.5 text-xs text-muted">{activeToast.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              aria-label="Dismiss achievement notification"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-primary"
            >
              ×
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
