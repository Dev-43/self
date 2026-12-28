import Link from "next/link";
import type { ReactNode } from "react";
import { CopyEmailButton } from "@/components/delight/CopyEmailButton";
import type { SeedSiteSettings } from "@/data/seed";
import { formatResumeUpdatedLabel, resolveResumeHref } from "@/lib/resume";
import { HudBackdrop } from "./HudBackdrop";
import { IstClock } from "./IstClock";

interface HeroStatusWindowProps {
  settings: SeedSiteSettings;
  visualSlot?: ReactNode;
}

export function HeroStatusWindow({
  settings,
  visualSlot,
}: HeroStatusWindowProps) {
  const resume = resolveResumeHref(settings.resumeUrl);
  const resumeUpdatedLabel = formatResumeUpdatedLabel(settings.resumeUpdatedAt);

  const resumeProps = resume.isExternal
    ? { target: "_blank" as const, rel: "noopener noreferrer" }
    : {};

  return (
    <div className="relative isolate rounded-2xl border border-hud bg-surface/65 p-6 sm:p-8 lg:p-10">
      <HudBackdrop />

      <div
        className={
          visualSlot
            ? "grid items-center gap-8 lg:grid-cols-12"
            : "max-w-3xl"
        }
      >
        <div className={visualSlot ? "lg:col-span-7" : undefined}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-muted">
              <span data-lore-only>Status Window / </span>
              <span>Agent Systems Engineer</span>
            </span>
          </div>

          <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
            {settings.name}
          </h1>

          <p
            data-lore-only
            className="mt-2 font-mono text-xs text-accent-gold sm:text-sm"
          >
            Class: {settings.classLine}
          </p>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-primary/90 sm:text-lg">
            {settings.valueLine}
          </p>

          {/* Metadata pills: Location, Live IST clock, Resume, Open-to badge */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-hud bg-surface/80 px-2.5 py-1 font-mono text-xs text-muted">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 text-accent-gold"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  d="M8 14s4.5-4.1 4.5-7.75a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="8" cy="6.25" r="1.5" />
              </svg>
              <span>{settings.location}</span>
            </span>

            <IstClock />

            <a
              href={resume.href}
              {...resumeProps}
              data-track-resume="true"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-hud bg-surface/80 px-2.5 py-1 font-mono text-xs text-primary underline decoration-accent-blue/70 underline-offset-4 transition-colors hover:border-accent-blue hover:bg-elevated"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 text-accent-blue"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  d="M9.5 2H4.5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V5L9.5 2Z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M9.5 2v3h3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>
                Resume
                {resumeUpdatedLabel
                  ? ` (${resumeUpdatedLabel})`
                  : resume.isPlaceholder
                    ? " [BLANK: PDF]"
                    : ""}
              </span>
            </a>

            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-accent-gold/45 bg-elevated px-2.5 py-1 font-mono text-xs text-primary">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0 text-accent-gold"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  d="m3.5 8.2 2.8 2.8 6.2-6.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                Open to: {settings.openTo} ({settings.availability})
              </span>
            </span>
          </div>

          {/* Primary & secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="#projects"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent-gold px-5 py-2.5 text-sm font-medium text-accent-gold-fg transition-transform active:scale-[0.96]"
            >
              See projects
            </Link>

            <a
              href={resume.href}
              {...resumeProps}
              data-track-resume="true"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-hud bg-surface px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:border-accent-blue hover:bg-elevated active:scale-[0.96]"
            >
              <span>Resume</span>
              {resumeUpdatedLabel ? (
                <span className="font-mono text-xs text-muted">
                  ({resumeUpdatedLabel})
                </span>
              ) : null}
            </a>

            <CopyEmailButton
              email={settings.socials.email}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-hud bg-surface px-4 py-2.5 font-mono text-xs font-medium text-primary transition-colors hover:border-accent-gold hover:bg-elevated active:scale-[0.96]"
            />

            <Link
              href="#contact"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-hud bg-transparent px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-primary active:scale-[0.96]"
            >
              Contact
            </Link>
          </div>
        </div>

        {visualSlot ? (
          <div className="lg:col-span-5">{visualSlot}</div>
        ) : null}
      </div>
    </div>
  );
}
