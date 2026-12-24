"use client";

import { useId, useState } from "react";
import type { SeedProjectStatus } from "@/data/seed";

export interface StatusMeta {
  label: string;
  description: string;
  tone: "gold" | "blue" | "neutral";
}

export const STATUS_META: Record<SeedProjectStatus, StatusMeta> = {
  Live: {
    label: "Live",
    description: "Deployed and publicly reachable online.",
    tone: "gold",
  },
  Shipped: {
    label: "Shipped",
    description: "Completed build used in production or daily workflows.",
    tone: "gold",
  },
  HackathonEntry: {
    label: "Hackathon entry",
    description: "Built and submitted under live hackathon constraints.",
    tone: "blue",
  },
  InProgress: {
    label: "In progress",
    description: "Actively under construction.",
    tone: "blue",
  },
  Prototype: {
    label: "Prototype",
    description: "Working proof-of-concept validating core system mechanics.",
    tone: "neutral",
  },
  Learning: {
    label: "Learning",
    description: "Focused engineering study or research paper implementation.",
    tone: "neutral",
  },
  Paused: {
    label: "Paused",
    description: "Archived build; architectural lessons documented.",
    tone: "neutral",
  },
};

export function StatusBadge({ status }: { status: SeedProjectStatus }) {
  const meta = STATUS_META[status];
  const tooltipId = useId();
  const [dismissed, setDismissed] = useState(false);

  const toneClass =
    meta.tone === "gold"
      ? "border-accent-gold/50 bg-elevated text-accent-gold"
      : meta.tone === "blue"
        ? "border-accent-blue/50 bg-elevated text-accent-blue"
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
        className={`inline-flex min-h-7 items-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium transition-colors ${toneClass}`}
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
        <span className="block font-mono text-[11px] font-medium text-accent-gold">
          {meta.label}
        </span>
        <span className="mt-0.5 block text-muted">{meta.description}</span>
      </span>
    </span>
  );
}
