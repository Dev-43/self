import type { CheckpointStepId } from "@/lib/checkpoint-events";

export interface AgentTraceStep {
  step: CheckpointStepId;
  detail: string;
  durationMs: number;
}

const VALID_STEPS = new Set<CheckpointStepId>([
  "plan",
  "tool",
  "fail",
  "rewind",
  "retry",
  "verified",
]);

/**
 * Validates per-project `trace` JSON from database/seed records.
 * Returns null if absent or malformed so invalid JSON never breaks a dossier route.
 */
export function parseAgentTrace(raw: unknown): AgentTraceStep[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 24) {
    return null;
  }

  const parsed: AgentTraceStep[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") {
      return null;
    }
    const candidate = entry as Record<string, unknown>;
    const step = candidate.step;
    const detail =
      typeof candidate.detail === "string" ? candidate.detail.trim() : "";

    if (
      typeof step !== "string" ||
      !VALID_STEPS.has(step as CheckpointStepId) ||
      detail.length === 0
    ) {
      return null;
    }

    const rawDuration =
      typeof candidate.durationMs === "number" &&
      Number.isFinite(candidate.durationMs)
        ? candidate.durationMs
        : step === "verified"
          ? 2400
          : 1300;

    parsed.push({
      step: step as CheckpointStepId,
      detail: detail.slice(0, 180),
      durationMs: Math.min(5000, Math.max(600, Math.round(rawDuration))),
    });
  }

  return parsed;
}
