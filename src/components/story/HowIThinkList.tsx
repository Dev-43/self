"use client";

import type { ReactNode } from "react";
import { useState } from "react";

export interface RenderedWriteupItem {
  id: string;
  orderLabel: string;
  title: string;
  body: ReactNode;
}

export function HowIThinkList({
  items,
}: {
  items: RenderedWriteupItem[];
}) {
  const [density, setDensity] = useState<"default" | "long">("default");

  return (
    <div>
      <div
        role="group"
        aria-label="Write-up density"
        className="mb-4 flex items-center justify-end gap-1 font-mono text-xs"
      >
        <span className="mr-1 text-muted">Density:</span>
        <button
          type="button"
          aria-pressed={density === "default"}
          onClick={() => setDensity("default")}
          className={`min-h-10 rounded-lg px-3 py-1.5 transition-colors ${
            density === "default"
              ? "bg-elevated text-primary"
              : "text-muted hover:text-primary"
          }`}
        >
          Default
        </button>
        <span aria-hidden="true" className="text-hud">
          |
        </span>
        <button
          type="button"
          aria-pressed={density === "long"}
          onClick={() => setDensity("long")}
          className={`min-h-10 rounded-lg px-3 py-1.5 transition-colors ${
            density === "long"
              ? "bg-elevated text-primary"
              : "text-muted hover:text-primary"
          }`}
        >
          Long
        </button>
      </div>

      <div className="divide-y divide-hud border-y border-hud">
        {items.map((item) =>
          density === "long" ? (
            <article key={item.id} className="py-5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-muted tabular-nums">
                  {item.orderLabel}
                </span>
                <h3 className="font-heading text-xl font-semibold text-primary">
                  {item.title}
                </h3>
              </div>
              <div className="mt-3 pl-7">{item.body}</div>
            </article>
          ) : (
            <details key={item.id} className="group py-3.5">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3">
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {item.orderLabel}
                  </span>
                  <span className="font-heading text-lg font-semibold text-primary group-hover:text-accent-blue">
                    {item.title}
                  </span>
                </span>
                <span className="font-mono text-xs text-muted">Read</span>
              </summary>
              <div className="mt-3 pb-2 pl-7">{item.body}</div>
            </details>
          ),
        )}
      </div>
    </div>
  );
}
