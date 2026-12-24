"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";

export interface WebLineGeometry {
  nodes: Array<{ x: number; y: number }>;
  arcs: string[];
}

/**
 * Computes deterministic SVG node centers and catenary web-line paths across
 * 1..4 flagship columns inside a 900x48 coordinate space.
 */
export function buildWebLineGeometry(rawCount: number): WebLineGeometry {
  const count = Math.max(1, Math.min(4, Math.floor(rawCount)));
  const width = 900;
  const step = width / count;

  const nodes = Array.from({ length: count }, (_, index) => ({
    x: Math.round(step * index + step / 2),
    y: 30,
  }));

  const arcs: string[] = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const start = nodes[i];
    const end = nodes[i + 1];
    const midX = Math.round((start.x + end.x) / 2);
    arcs.push(`M ${start.x} ${start.y} Q ${midX} 6 ${end.x} ${end.y}`);
  }

  return { nodes, arcs };
}

export function InitiativeWebLines({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 88%", "end 55%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.4,
  });

  if (count < 2) {
    return null;
  }

  const { nodes, arcs } = buildWebLineGeometry(count);

  return (
    <div
      ref={ref}
      data-lore-only
      aria-hidden="true"
      className="mt-5 hidden lg:block"
    >
      <svg viewBox="0 0 900 44" className="h-11 w-full overflow-visible">
        {/* Base hairline tracks */}
        {arcs.map((d) => (
          <path
            key={`base-${d}`}
            d={d}
            fill="none"
            stroke="var(--border-hud)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
        ))}

        {/* Scroll-linked glowing web-lines */}
        {arcs.map((d) => (
          <motion.path
            key={`beam-${d}`}
            d={d}
            fill="none"
            stroke="var(--accent-blue)"
            strokeWidth="1.75"
            strokeLinecap="round"
            style={
              prefersReducedMotion
                ? undefined
                : { pathLength: smoothProgress }
            }
            initial={false}
            animate={prefersReducedMotion ? { pathLength: 1 } : undefined}
          />
        ))}

        {/* Column anchor junctions + vertical drop stems into each card */}
        {nodes.map((node, index) => (
          <g key={`node-${node.x}`}>
            <line
              x1={node.x}
              y1={node.y}
              x2={node.x}
              y2={44}
              stroke="var(--border-hud)"
              strokeWidth="1.25"
            />
            <circle
              cx={node.x}
              cy={node.y}
              r="4.5"
              fill="var(--bg-surface)"
              stroke={index === 0 ? "var(--accent-gold)" : "var(--accent-blue)"}
              strokeWidth="1.75"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
