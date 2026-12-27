"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { usePreferences } from "@/components/shell/PreferencesProvider";

const SPOTLIGHT_HALF_PX = 280; // half of 35rem (560px)

/**
 * Brittany-style desktop cursor spotlight driven exclusively via GPU compositor
 * `translate3d` inside a rAF-throttled passive pointer listener (zero React re-renders
 * or radial-gradient repaints on pointermove). Hidden in Recruiter View and on touch devices.
 */
export function CursorSpotlight() {
  const { isRecruiterView } = usePreferences();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const discRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isRecruiterView || prefersReducedMotion) {
      return undefined;
    }

    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return undefined;
    }

    let rafId: number | null = null;
    let latestX = -9999;
    let latestY = -9999;

    const flush = () => {
      rafId = null;
      const el = discRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${Math.round(latestX - SPOTLIGHT_HALF_PX)}px, ${Math.round(latestY - SPOTLIGHT_HALF_PX)}px, 0)`;
      el.style.opacity = "1";
    };

    const onPointerMove = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isRecruiterView, prefersReducedMotion]);

  if (isRecruiterView || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      ref={discRef}
      data-lore-only
      aria-hidden="true"
      style={{
        opacity: 0,
        transform: "translate3d(-9999px, -9999px, 0)",
        background:
          "radial-gradient(circle, color-mix(in srgb, var(--accent-blue) 9%, transparent) 0%, transparent 68%)",
      }}
      className="pointer-events-none fixed left-0 top-0 z-0 hidden h-[35rem] w-[35rem] rounded-full transition-opacity duration-300 lg:block"
    />
  );
}
