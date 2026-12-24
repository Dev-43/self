"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { CheckpointTraceDiagram } from "@/components/hero/CheckpointTraceDiagram";
import { usePreferences } from "@/components/shell/PreferencesProvider";
import type { AgentTraceStep } from "@/lib/agent-trace";

const STEP_LABELS: Record<AgentTraceStep["step"], string> = {
  plan: "Plan",
  tool: "Tool Call",
  fail: "Failure ✗",
  rewind: "Rewind ↺",
  retry: "Retry",
  verified: "Verified ✓",
};

export function AgentTraceReplay({ steps }: { steps: AgentTraceStep[] }) {
  const { isRecruiterView } = usePreferences();
  const prefersReducedMotion = useReducedMotion();
  const autoDisabled = Boolean(isRecruiterView || prefersReducedMotion);

  const [index, setIndex] = useState<number>(
    autoDisabled ? steps.length - 1 : 0,
  );
  const [playing, setPlaying] = useState<boolean>(!autoDisabled);

  const safeIndex = Math.min(index, steps.length - 1);
  const current = steps[safeIndex];
  const isAutoPlaying = playing && !autoDisabled;

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % steps.length);
    }, current.durationMs);

    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, current.durationMs, steps.length, safeIndex]);

  return (
    <div className="rounded-xl border border-hud bg-canvas/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hud pb-3">
        <div>
          <p className="font-mono text-xs font-medium text-primary">
            <span data-lore-only>Checkpoint Trace Replay</span>
            <span data-recruiter-only>Execution &amp; Recovery Trace</span>
          </p>
          <p className="mt-0.5 text-xs text-muted">{current.detail}</p>
        </div>

        {!autoDisabled ? (
          <button
            type="button"
            onClick={() => setPlaying((prev) => !prev)}
            className="inline-flex min-h-9 items-center rounded-lg border border-hud bg-elevated px-3 py-1 font-mono text-xs text-primary transition-colors hover:border-accent-blue active:scale-[0.96]"
          >
            {playing ? "Pause" : "Replay"}
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid items-center gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CheckpointTraceDiagram
            activeStep={current.step}
            staticMode={Boolean(prefersReducedMotion)}
          />
        </div>

        <ol
          aria-label="Agent execution trace steps"
          className="space-y-1.5 lg:col-span-5"
        >
          {steps.map((item, stepIdx) => {
            const isActive = stepIdx === safeIndex;
            return (
              <li key={`${item.step}-${stepIdx}`}>
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => {
                    setPlaying(false);
                    setIndex(stepIdx);
                  }}
                  className={`flex min-h-10 w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors ${
                    isActive
                      ? item.step === "fail"
                        ? "border-status-error/60 bg-elevated text-primary"
                        : item.step === "verified"
                          ? "border-accent-gold/60 bg-elevated text-primary"
                          : "border-accent-blue/60 bg-elevated text-primary"
                      : "border-hud bg-surface/65 text-muted hover:text-primary"
                  }`}
                >
                  <span className="font-mono text-xs tabular-nums text-muted">
                    0{stepIdx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-xs font-medium">
                      {STEP_LABELS[item.step]}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {item.detail}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
