"use client";

import { useId, useState } from "react";
import type { SeedProjectStatus } from "@/data/seed";
import { STATUS_META } from "@/lib/project-status";

export function StatusBadge({ status }: { status: SeedProjectStatus }) {
  const meta = STATUS_META[status];
  const tooltipId = useId();
  const [dismissed, setDismissed] = useState(false);

  const toneClass =
    meta.tone === "gold"
      ? "border-accent-gold/75 bg-surface text-primary"
      : meta.tone === "blue"
        ? "border-accent-blue/75 bg-surface text-primary"
        : "border-hud bg-elevated/70 text-muted";

  return (
    <span
      className="group/badge relative inline-flex"
      onMouseLeave={() => setDismissed(false)}
    >
      <button
        type="button"
        aria-describedby={tooltipId}
        onFocus={() => setDismissed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setDismissed(true);
          }
        }}
        className={`relative inline-flex min-h-7 items-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium transition-colors after:absolute after:-inset-1.5 after:content-[''] ${toneClass}`}
      >
        {meta.label}
      </button>

      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full right-0 z-20 mb-2 w-56 rounded-lg border border-hud bg-surface p-2.5 text-left font-sans text-xs font-normal leading-snug text-primary shadow-lg shadow-black/30 transition-opacity duration-150 ${
          dismissed
            ? "opacity-0"
            : "opacity-0 group-focus-within/badge:opacity-100 group-hover/badge:opacity-100"
        }`}
      >
        <span className="block font-mono text-[11px] font-semibold text-primary">
          {meta.label}
        </span>
        <span className="mt-0.5 block text-muted">{meta.description}</span>
      </span>
    </span>
  );
}
