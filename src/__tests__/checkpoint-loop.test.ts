import { describe, expect, it, vi } from "vitest";
import {
  CHECKPOINT_LOOP_STEPS,
  type CheckpointEventType,
  emitCheckpointEvent,
  getStepConfig,
  nextCheckpointStep,
  subscribeCheckpointEvents,
} from "@/lib/checkpoint-events";

describe("T1.2 Return-by-Checkpoint state machine & event bus", () => {
  it("cycles deterministically through all steps and holds Verified for 2.5s", () => {
    const visited: string[] = [];
    let current = CHECKPOINT_LOOP_STEPS[0].id;

    for (let i = 0; i < CHECKPOINT_LOOP_STEPS.length; i += 1) {
      visited.push(current);
      current = nextCheckpointStep(current);
    }

    expect(visited).toEqual([
      "plan",
      "tool",
      "fail",
      "rewind",
      "retry",
      "verified",
    ]);
    expect(current).toBe("plan");
    expect(getStepConfig("verified").durationMs).toBe(2500);
  });

  it("delivers fail, rewind, and verified events and unsubscribes cleanly", () => {
    const received: CheckpointEventType[] = [];
    const handler = vi.fn((evt: { type: CheckpointEventType }) => {
      received.push(evt.type);
    });

    const unsubscribe = subscribeCheckpointEvents(handler);

    emitCheckpointEvent("fail", 100);
    emitCheckpointEvent("rewind", 200);
    emitCheckpointEvent("verified", 300);
    unsubscribe();
    emitCheckpointEvent("fail", 400);

    expect(received).toEqual(["fail", "rewind", "verified"]);
    expect(handler).toHaveBeenCalledTimes(3);
  });
});
