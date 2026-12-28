"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type {
  SeedHackathon,
  SeedProject,
  SeedTimelineItem,
} from "@/data/seed";
import { type ArcNodeKind, buildArcsTimeline } from "@/lib/timeline";
import { resolveSafeUrl } from "@/lib/urls";

interface ArcsTimelineSectionProps {
  timelineItems: SeedTimelineItem[];
  projects: SeedProject[];
  hackathons: SeedHackathon[];
}

const KIND_LABELS: Record<ArcNodeKind, string> = {
  education: "Education",
  leadership: "Leadership",
  milestone: "Milestone",
  project: "Project",
  hackathon: "Hackathon",
};

export function ArcsTimelineSection({
  timelineItems,
  projects,
  hackathons,
}: ArcsTimelineSectionProps) {
  const [showEverything, setShowEverything] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 80%", "end 55%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.4,
  });

  const nodes = useMemo(
    () =>
      buildArcsTimeline(timelineItems, projects, hackathons, showEverything),
    [timelineItems, projects, hackathons, showEverything],
  );

  return (
    <section
      id="timeline"
      aria-labelledby="heading-timeline"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="heading-timeline"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>Arcs / </span>
            <span>Timeline &amp; Leadership</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
            Growth from 2024 to present across coursework, student leadership, and shipped systems.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={showEverything}
          onClick={() => setShowEverything((prev) => !prev)}
          className={`inline-flex min-h-10 items-center rounded-xl border px-4 py-2 font-mono text-xs font-medium transition-colors active:scale-[0.96] ${
            showEverything
              ? "border-accent-gold bg-accent-gold text-accent-gold-fg"
              : "border-hud bg-surface text-muted hover:bg-elevated hover:text-primary"
          }`}
        >
          Show everything
        </button>
      </div>

      <div ref={listRef} className="relative mt-6 pl-8 sm:pl-10">
        {/* Base vertical hairline rail */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 left-3 top-3 w-px bg-hud"
        />

        {/* Scroll-linked vertical web-line when Show everything is active (lore mode only) */}
        {showEverything ? (
          <svg
            data-lore-only
            aria-hidden="true"
            viewBox="0 0 8 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-3 left-[9px] top-3 w-2"
          >
            <motion.line
              x1="4"
              y1="0"
              x2="4"
              y2="1000"
              stroke="var(--accent-blue)"
              strokeWidth="2.25"
              strokeLinecap="round"
              style={
                prefersReducedMotion
                  ? undefined
                  : { pathLength: smoothProgress }
              }
              initial={false}
              animate={prefersReducedMotion ? { pathLength: 1 } : undefined}
            />
          </svg>
        ) : null}

        <ol className="space-y-4">
          {nodes.map((node) => {
            const safeHref = resolveSafeUrl(node.href, { allowRelative: true });
            const isLeadershipOrEdu =
              node.kind === "leadership" || node.kind === "education";

            return (
              <li key={node.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[1.6rem] top-5 h-3 w-3 rounded-full border-2 bg-canvas sm:-left-[2.1rem] ${
                    isLeadershipOrEdu
                      ? "border-accent-gold"
                      : "border-accent-blue"
                  }`}
                />

                <div className="rounded-2xl border border-hud bg-surface p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                    <span
                      className={`rounded-md border bg-elevated/65 px-2 py-0.5 font-medium text-primary ${
                        isLeadershipOrEdu
                          ? "border-accent-gold/75"
                          : "border-accent-blue/75"
                      }`}
                    >
                      {KIND_LABELS[node.kind]}
                    </span>
                    <span className="text-muted">{node.date}</span>
                  </div>

                  <h3 className="mt-1.5 font-heading text-lg font-semibold text-primary">
                    {safeHref ? (
                      safeHref.isExternal ? (
                        <a
                          href={safeHref.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
                        >
                          {node.title}
                        </a>
                      ) : (
                        <Link
                          href={safeHref.href}
                          className="underline decoration-accent-gold underline-offset-4 hover:text-accent-gold"
                        >
                          {node.title}
                        </Link>
                      )
                    ) : (
                      node.title
                    )}
                  </h3>

                  {node.detail ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {node.detail}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
