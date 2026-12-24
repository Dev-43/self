"use client";

import { motion } from "motion/react";
import type { CheckpointStepId } from "@/lib/checkpoint-events";

export interface CheckpointTraceDiagramProps {
  activeStep: CheckpointStepId;
  staticMode?: boolean;
}

export function CheckpointTraceDiagram({
  activeStep,
  staticMode = false,
}: CheckpointTraceDiagramProps) {
  const step: CheckpointStepId = staticMode ? "verified" : activeStep;

  const planActive =
    step === "plan" ||
    step === "tool" ||
    step === "rewind" ||
    step === "retry" ||
    step === "verified";
  const toolActive = step === "tool" || step === "fail";
  const failActive = step === "fail";
  const rewindActive = step === "rewind";
  const retryActive = step === "retry" || step === "verified";
  const verifiedLocked = step === "verified";

  const pathTransition = staticMode
    ? { duration: 0 }
    : { duration: 0.45, ease: "easeOut" as const };

  return (
    <svg
      viewBox="0 0 380 232"
      role="img"
      aria-label="Agent checkpoint verification trace: Plan, Tool Call, Failure, Rewind to checkpoint, and Retry to Verified output"
      className="h-auto w-full select-none"
    >
      {/* Base HUD connectors */}
      <line
        x1="112"
        y1="54"
        x2="142"
        y2="54"
        stroke="var(--border-hud)"
        strokeWidth="1.5"
      />
      <line
        x1="238"
        y1="54"
        x2="268"
        y2="54"
        stroke="var(--border-hud)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      <path
        d="M 316 74 C 316 125, 270 125, 238 125"
        fill="none"
        stroke="var(--border-hud)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      <path
        d="M 142 125 C 110 125, 64 125, 64 74"
        fill="none"
        stroke="var(--border-hud)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      <path
        d="M 64 74 L 64 190 L 114 190"
        fill="none"
        stroke="var(--border-hud)"
        strokeWidth="1.5"
      />

      {/* Animated active strokes */}
      <motion.line
        x1="112"
        y1="54"
        x2="142"
        y2="54"
        stroke="var(--accent-blue)"
        strokeWidth="1.75"
        initial={false}
        animate={{
          pathLength: toolActive || verifiedLocked ? 1 : 0,
          opacity: toolActive || verifiedLocked ? 1 : 0,
        }}
        transition={pathTransition}
      />

      <motion.line
        x1="238"
        y1="54"
        x2="268"
        y2="54"
        stroke="var(--status-error)"
        strokeWidth="1.75"
        initial={false}
        animate={{
          pathLength: failActive ? 1 : 0,
          opacity: failActive ? 1 : 0,
        }}
        transition={pathTransition}
      />

      <motion.path
        d="M 316 74 C 316 125, 270 125, 238 125"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="1.75"
        initial={false}
        animate={{
          pathLength: rewindActive ? 1 : 0,
          opacity: rewindActive ? 1 : 0,
        }}
        transition={pathTransition}
      />
      <motion.path
        d="M 142 125 C 110 125, 64 125, 64 74"
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="1.75"
        initial={false}
        animate={{
          pathLength: rewindActive ? 1 : 0,
          opacity: rewindActive ? 1 : 0,
        }}
        transition={pathTransition}
      />

      <motion.path
        d="M 64 74 L 64 190 L 114 190"
        fill="none"
        stroke={verifiedLocked ? "var(--accent-gold)" : "var(--accent-blue)"}
        strokeWidth="1.75"
        initial={false}
        animate={{
          pathLength: retryActive ? 1 : 0,
          opacity: retryActive ? 1 : 0,
        }}
        transition={pathTransition}
      />

      {/* Checkpoint badge above Node 1 */}
      <text
        x="64"
        y="24"
        textAnchor="middle"
        fill="var(--accent-blue)"
        fontSize="9.5"
        fontFamily="var(--font-mono)"
      >
        checkpoint
      </text>

      {/* Node 1: Plan */}
      <g>
        <rect
          x="16"
          y="34"
          width="96"
          height="40"
          rx="10"
          fill={planActive ? "var(--bg-elevated)" : "var(--bg-surface)"}
          stroke={
            step === "plan" || rewindActive
              ? "var(--accent-blue)"
              : "var(--border-hud)"
          }
          strokeWidth={step === "plan" || rewindActive ? "1.75" : "1"}
        />
        <text
          x="64"
          y="58"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="12"
          fontWeight="500"
          fontFamily="var(--font-mono)"
        >
          Plan
        </text>
      </g>

      {/* Node 2: Tool Call */}
      <g>
        <rect
          x="142"
          y="34"
          width="96"
          height="40"
          rx="10"
          fill={step === "tool" ? "var(--bg-elevated)" : "var(--bg-surface)"}
          stroke={step === "tool" ? "var(--accent-blue)" : "var(--border-hud)"}
          strokeWidth={step === "tool" ? "1.75" : "1"}
        />
        <text
          x="190"
          y="58"
          textAnchor="middle"
          fill={step === "tool" ? "var(--text-primary)" : "var(--text-muted)"}
          fontSize="12"
          fontWeight="500"
          fontFamily="var(--font-mono)"
        >
          Tool Call
        </text>
      </g>

      {/* Node 3: Failure X */}
      <g>
        <rect
          x="268"
          y="34"
          width="96"
          height="40"
          rx="10"
          fill={failActive ? "var(--bg-elevated)" : "var(--bg-surface)"}
          stroke={failActive ? "var(--status-error)" : "var(--border-hud)"}
          strokeWidth={failActive ? "1.75" : "1"}
          strokeDasharray={failActive ? undefined : "3 3"}
        />
        <text
          x="316"
          y="58"
          textAnchor="middle"
          fill={failActive ? "var(--status-error)" : "var(--text-muted)"}
          fontSize="12"
          fontWeight="500"
          fontFamily="var(--font-mono)"
        >
          Failure ✗
        </text>
      </g>

      {/* Node 4: Rewind */}
      <g>
        <rect
          x="142"
          y="106"
          width="96"
          height="38"
          rx="10"
          fill={rewindActive ? "var(--bg-elevated)" : "var(--bg-surface)"}
          stroke={rewindActive ? "var(--accent-blue)" : "var(--border-hud)"}
          strokeWidth={rewindActive ? "1.75" : "1"}
        />
        <text
          x="190"
          y="129"
          textAnchor="middle"
          fill={rewindActive ? "var(--accent-blue)" : "var(--text-muted)"}
          fontSize="12"
          fontWeight="500"
          fontFamily="var(--font-mono)"
        >
          Rewind ↺
        </text>
      </g>

      {/* Node 5: Retry -> Verified */}
      <g>
        {verifiedLocked ? (
          <motion.rect
            x="110"
            y="164"
            width="258"
            height="52"
            rx="14"
            fill="none"
            stroke="var(--accent-gold)"
            strokeWidth="1.25"
            initial={false}
            animate={{ opacity: staticMode ? 0.3 : [0.18, 0.42, 0.25] }}
            transition={
              staticMode
                ? { duration: 0 }
                : { duration: 1.6, ease: "easeInOut" }
            }
          />
        ) : null}

        <rect
          x="114"
          y="168"
          width="250"
          height="44"
          rx="11"
          fill={retryActive ? "var(--bg-elevated)" : "var(--bg-surface)"}
          stroke={
            verifiedLocked
              ? "var(--accent-gold)"
              : step === "retry"
                ? "var(--accent-blue)"
                : "var(--border-hud)"
          }
          strokeWidth={retryActive ? "1.75" : "1"}
        />

        <text
          x="166"
          y="194"
          textAnchor="middle"
          fill={
            step === "retry" ? "var(--accent-blue)" : "var(--text-muted)"
          }
          fontSize="12"
          fontWeight="500"
          fontFamily="var(--font-mono)"
        >
          Retry
        </text>

        <line
          x1="204"
          y1="190"
          x2="224"
          y2="190"
          stroke={verifiedLocked ? "var(--accent-gold)" : "var(--border-hud)"}
          strokeWidth="1.5"
        />

        <text
          x="294"
          y="194"
          textAnchor="middle"
          fill={
            verifiedLocked ? "var(--accent-gold)" : "var(--text-muted)"
          }
          fontSize="12.5"
          fontWeight="600"
          fontFamily="var(--font-mono)"
        >
          Verified ✓
        </text>
      </g>
    </svg>
  );
}
