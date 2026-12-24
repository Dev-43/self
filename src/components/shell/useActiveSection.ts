"use client";

import { useEffect, useState } from "react";
import { PUBLIC_SECTIONS } from "@/lib/sections";

export function useActiveSection(enabled = true): string {
  const [activeId, setActiveId] = useState<string>(PUBLIC_SECTIONS[0].id);

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") {
      return;
    }

    const elements = PUBLIC_SECTIONS.map((s) =>
      document.getElementById(s.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const intersecting = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersecting.add(entry.target.id);
          } else {
            intersecting.delete(entry.target.id);
          }
        }

        const firstActive = PUBLIC_SECTIONS.find((s) =>
          intersecting.has(s.id),
        );
        if (firstActive) {
          setActiveId(firstActive.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0, 0.2],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [enabled]);

  return activeId;
}
