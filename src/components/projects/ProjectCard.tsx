import Image from "next/image";
import Link from "next/link";
import type { SeedProject } from "@/data/seed";
import { resolveSafeUrl } from "@/lib/urls";
import { StatusBadge } from "./StatusBadge";

export interface ProjectCardProps {
  project: SeedProject;
  variant?: "flagship" | "standard";
  showDossierLink?: boolean;
}

function latestVersionTag(
  versions: Record<string, string> | null,
): string | null {
  if (!versions) return null;
  const keys = Object.keys(versions);
  return keys.length > 0 ? keys[keys.length - 1] : null;
}

export function ProjectCard({
  project,
  variant = "standard",
  showDossierLink = project.tier === "flagship",
}: ProjectCardProps) {
  const isFlagship = variant === "flagship";
  const thumbnail = resolveSafeUrl(project.images[0], { allowRelative: true });
  const sourceLink = resolveSafeUrl(project.sourceUrl);
  const liveLink = resolveSafeUrl(project.liveUrl);
  const demoLink = resolveSafeUrl(project.demoUrl);
  const versionTag = latestVersionTag(project.versions);
  const showDate =
    Boolean(project.startDate) && !project.startDate.startsWith("[BLANK");

  const stackLimit = isFlagship ? 7 : 5;
  const visibleStack = project.stack.slice(0, stackLimit);
  const extraStackCount = Math.max(0, project.stack.length - visibleStack.length);

  return (
    <article className="pf-project-card relative flex h-full flex-col rounded-2xl border border-hud bg-surface p-5 transition-opacity duration-200">
      {/* Subtle gold border beam on hover/focus-within for flagships (lore mode only) */}
      {isFlagship ? (
        <span
          data-lore-only
          aria-hidden="true"
          className="pf-border-beam pointer-events-none absolute inset-0 rounded-2xl border border-accent-gold shadow-[0_0_20px_-6px_var(--accent-gold)]"
        />
      ) : null}

      {/* Thumbnail or maazx-style GitHub-icon fallback */}
      {thumbnail &&
      (!thumbnail.isExternal ||
        thumbnail.href.includes(".public.blob.vercel-storage.com/")) ? (
        <div className="pf-img-outline relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl bg-elevated">
          <Image
            src={thumbnail.href}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-hud bg-elevated/65 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-primary/80"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
            <span className="truncate">
              {project.githubRepo ?? project.slug}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted">
            {versionTag ? (
              <span className="rounded border border-accent-blue/40 bg-canvas/70 px-1.5 py-0.5 text-accent-blue">
                {versionTag}
              </span>
            ) : null}
            {showDate ? <span>{project.startDate}</span> : null}
          </div>
        </div>
      )}

      {/* Title & Status Badge */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-heading text-lg font-semibold leading-snug text-primary sm:text-xl">
          {project.title}
        </h3>
        <StatusBadge status={project.status} />
      </div>

      {/* Honest one-line summary */}
      <p className="mt-2.5 text-sm leading-relaxed text-muted">
        {project.summary}
      </p>

      {/* Inline Brittany-style metric badge */}
      {project.metric ? (
        <p className="mt-3 rounded-lg border border-accent-gold/35 bg-elevated/75 px-3 py-1.5 font-mono text-xs text-primary">
          {project.metric.replaceAll(" · ", " / ")}
        </p>
      ) : null}

      {/* Stack pills */}
      {visibleStack.length > 0 ? (
        <ul
          aria-label={`${project.title} tech stack`}
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {visibleStack.map((tech) => (
            <li
              key={tech}
              className="rounded-md border border-hud bg-canvas/65 px-2 py-0.5 font-mono text-xs text-muted"
            >
              {tech}
            </li>
          ))}
          {extraStackCount > 0 ? (
            <li className="rounded-md border border-hud bg-canvas/65 px-2 py-0.5 font-mono text-xs text-muted tabular-nums">
              +{extraStackCount}
            </li>
          ) : null}
        </ul>
      ) : null}

      {/* Footer actions */}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {showDossierLink ? (
          <Link
            href={`/projects/${project.slug}`}
            data-track-project={project.slug}
            data-track-kind="dossier"
            className="inline-flex min-h-10 items-center rounded-[10px] bg-elevated px-3.5 py-2 font-mono text-xs font-medium text-primary underline decoration-accent-gold decoration-2 underline-offset-4 transition-colors hover:border-accent-gold active:scale-[0.96]"
          >
            Mission dossier
          </Link>
        ) : null}

        {liveLink ? (
          <a
            href={liveLink.href}
            target="_blank"
            rel="noopener noreferrer"
            data-track-project={project.slug}
            data-track-kind="live"
            className="inline-flex min-h-10 items-center rounded-[10px] border border-hud px-3 py-2 font-mono text-xs text-primary underline decoration-accent-blue underline-offset-4 transition-colors hover:border-accent-blue hover:bg-elevated active:scale-[0.96]"
          >
            Live
          </a>
        ) : null}

        {demoLink ? (
          <a
            href={demoLink.href}
            target="_blank"
            rel="noopener noreferrer"
            data-track-project={project.slug}
            data-track-kind="demo"
            className="inline-flex min-h-10 items-center rounded-[10px] border border-hud px-3 py-2 font-mono text-xs text-primary transition-colors hover:border-accent-blue hover:bg-elevated active:scale-[0.96]"
          >
            Demo
          </a>
        ) : null}

        {sourceLink ? (
          <a
            href={sourceLink.href}
            target="_blank"
            rel="noopener noreferrer"
            data-track-project={project.slug}
            data-track-kind="source"
            className="inline-flex min-h-10 items-center rounded-[10px] border border-hud px-3 py-2 font-mono text-xs text-muted transition-colors hover:bg-elevated hover:text-primary active:scale-[0.96]"
          >
            Source
          </a>
        ) : null}
      </div>
    </article>
  );
}
