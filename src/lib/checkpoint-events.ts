export type CheckpointEventType = "fail" | "rewind" | "verified";

export type CheckpointStepId =
  | "plan"
  | "tool"
  | "fail"
  | "rewind"
  | "retry"
  | "verified";

export interface CheckpointStepConfig {
  id: CheckpointStepId;
  code: string;
  label: string;
  durationMs: number;
  emits: CheckpointEventType | null;
}

export const CHECKPOINT_LOOP_STEPS: readonly CheckpointStepConfig[] = [
  {
    id: "plan",
    code: "01",
    label: "Plan · checkpoint saved",
    durationMs: 1100,
    emits: null,
  },
  {
    id: "tool",
    code: "02",
    label: "Tool Call · executing",
    durationMs: 1100,
    emits: null,
  },
  {
    id: "fail",
    code: "03",
    label: "Failure ✗ · schema mismatch",
    durationMs: 1100,
    emits: "fail",
  },
  {
    id: "rewind",
    code: "04",
    label: "Rewind ↺ · restore checkpoint",
    durationMs: 1100,
    emits: "rewind",
  },
  {
    id: "retry",
    code: "05",
    label: "Retry · guarded call",
    durationMs: 950,
    emits: null,
  },
  {
    id: "verified",
    code: "06",
    label: "Verified ✓ · output locked",
    durationMs: 2500,
    emits: "verified",
  },
] as const;

export function getStepConfig(stepId: CheckpointStepId): CheckpointStepConfig {
  return (
    CHECKPOINT_LOOP_STEPS.find((step) => step.id === stepId) ??
    CHECKPOINT_LOOP_STEPS[CHECKPOINT_LOOP_STEPS.length - 1]
  );
}

export function nextCheckpointStep(current: CheckpointStepId): CheckpointStepId {
  const index = CHECKPOINT_LOOP_STEPS.findIndex((step) => step.id === current);
  if (index === -1) return CHECKPOINT_LOOP_STEPS[0].id;
  return CHECKPOINT_LOOP_STEPS[(index + 1) % CHECKPOINT_LOOP_STEPS.length].id;
}

export type CheckpointListener = (event: {
  type: CheckpointEventType;
  timestamp: number;
}) => void;

const listeners = new Set<CheckpointListener>();

export function subscribeCheckpointEvents(
  listener: CheckpointListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitCheckpointEvent(
  type: CheckpointEventType,
  timestamp = Date.now(),
): void {
  for (const listener of listeners) {
    listener({ type, timestamp });
  }
}
