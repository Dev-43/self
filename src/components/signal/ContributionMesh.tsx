"use client";

import { useMemo, useState } from "react";
import type { ContributionDay } from "@/lib/github";

export interface MeshCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function computeLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || maxCount <= 0) return 0;
  const ratio = count / maxCount;
  if (ratio >= 0.75) return 4;
  if (ratio >= 0.5) return 3;
  if (ratio >= 0.25) return 2;
  return 1;
}

/**
 * Builds up to 52 weeks x 7 days of contribution cells without calling Date.now(),
 * keeping Next.js Cache Components prerendering 100% deterministic.
 */
export function buildMeshWeeks(
  contributions: readonly ContributionDay[],
  referenceIso: string,
): MeshCell[][] {
  const TOTAL_DAYS = 52 * 7;
  let days: ContributionDay[];

  if (contributions.length > 0) {
    days = contributions.slice(-TOTAL_DAYS);
  } else {
    const parsedRef = Date.parse(referenceIso);
    const endMs = Number.isNaN(parsedRef)
      ? Date.UTC(2026, 0, 1)
      : parsedRef;
    const dayMs = 86_400_000;
    days = Array.from({ length: TOTAL_DAYS }, (_, idx) => {
      const ms = endMs - (TOTAL_DAYS - 1 - idx) * dayMs;
      return {
        date: new Date(ms).toISOString().slice(0, 10),
        count: 0,
      };
    });
  }

  const maxCount = days.reduce((max, d) => Math.max(max, d.count), 0);
  const cells: MeshCell[] = days.map((d) => ({
    date: d.date,
    count: d.count,
    level: computeLevel(d.count, maxCount),
  }));

  const weeks: MeshCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

const LEVEL_FILLS: Record<MeshCell["level"], string> = {
  0: "var(--bg-elevated)",
  1: "color-mix(in srgb, var(--accent-blue) 32%, var(--bg-elevated))",
  2: "color-mix(in srgb, var(--accent-blue) 58%, var(--bg-elevated))",
  3: "var(--accent-blue)",
  4: "var(--accent-gold)",
};

export function ContributionMesh({
  contributions,
  referenceIso,
}: {
  contributions: readonly ContributionDay[];
  referenceIso: string;
}) {
  const weeks = useMemo(
    () => buildMeshWeeks(contributions, referenceIso),
    [contributions, referenceIso],
  );
  const [selected, setSelected] = useState<MeshCell | null>(null);

  const cellSize = 10;
  const gap = 3;
  const step = cellSize + gap;
  const svgWidth = Math.max(1, weeks.length) * step;
  const svgHeight = 7 * step;

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-muted">
        <span aria-live="polite" className="tabular-nums">
          {selected
            ? `${selected.date}: ${selected.count} contribution${selected.count === 1 ? "" : "s"}`
            : "Hover or tap a node to inspect daily commits"}
        </span>

        <span
          aria-hidden="true"
          className="inline-flex items-center gap-1 text-[11px]"
        >
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className="inline-block h-2.5 w-2.5 rounded-[2px] border border-hud"
              style={{ backgroundColor: LEVEL_FILLS[lvl] }}
            />
          ))}
          <span>More</span>
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="group"
          aria-label="52-week GitHub contribution mesh"
          className="h-auto min-w-[34rem] w-full"
        >
          {weeks.map((week, colIdx) =>
            week.map((cell, rowIdx) => (
              <rect
                key={cell.date}
                x={colIdx * step}
                y={rowIdx * step}
                width={cellSize}
                height={cellSize}
                rx="2.5"
                fill={LEVEL_FILLS[cell.level]}
                stroke="var(--border-hud)"
                strokeWidth="0.75"
                role={cell.count > 0 ? "button" : undefined}
                tabIndex={cell.count > 0 ? 0 : undefined}
                aria-label={
                  cell.count > 0
                    ? `${cell.date}: ${cell.count} contributions`
                    : undefined
                }
                onMouseEnter={() => setSelected(cell)}
                onFocus={() => setSelected(cell)}
                onClick={() => setSelected(cell)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(cell);
                  }
                }}
                className="cursor-pointer transition-opacity hover:opacity-85"
              />
            )),
          )}
        </svg>
      </div>
    </div>
  );
}
