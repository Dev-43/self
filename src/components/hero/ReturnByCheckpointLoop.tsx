"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/shell/PreferencesProvider";
import {
  type CheckpointStepId,
  emitCheckpointEvent,
  getStepConfig,
  nextCheckpointStep,
} from "@/lib/checkpoint-events";
import { CheckpointTraceDiagram } from "./CheckpointTraceDiagram";

export function ReturnByCheckpointLoop() {
  const { isRecruiterView } = usePreferences();
  const prefersReducedMotion = useReducedMotion();
  const staticMode = Boolean(isRecruiterView || prefersReducedMotion);

  const containerRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<CheckpointStepId>("plan");
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (staticMode || !inView || !tabVisible) {
      return;
    }

    const currentConfig = getStepConfig(step);
    if (currentConfig.emits) {
      emitCheckpointEvent(currentConfig.emits);
    }

    const timer = window.setTimeout(() => {
      setStep((prev) => nextCheckpointStep(prev));
    }, currentConfig.durationMs);

    return () => window.clearTimeout(timer);
  }, [step, staticMode, inView, tabVisible]);

  const activeConfig = getStepConfig(staticMode ? "verified" : step);

  return (
    <div
      ref={containerRef}
      className="rounded-xl border border-hud bg-canvas/75 p-4"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-hud pb-2.5 font-mono text-xs">
        <span className="shrink-0 text-primary">
          <span data-lore-only>Return by Checkpoint</span>
          <span data-recruiter-only>Agent Verification Loop</span>
        </span>
        <span
          className={`tabular-nums ${
            activeConfig.id === "fail"
              ? "text-status-error"
              : activeConfig.id === "verified"
                ? "text-accent-gold"
                : "text-muted"
          }`}
        >
          {activeConfig.code} / {activeConfig.label.replace(" · ", ": ")}
        </span>
      </div>

      <CheckpointTraceDiagram
        activeStep={staticMode ? "verified" : step}
        staticMode={staticMode}
      />
    </div>
  );
}
