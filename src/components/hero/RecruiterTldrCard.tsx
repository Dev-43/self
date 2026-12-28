import Link from "next/link";
import { CopyEmailButton } from "@/components/delight/CopyEmailButton";
import type { SeedProject, SeedSiteSettings } from "@/data/seed";
import { formatResumeUpdatedLabel, resolveResumeHref } from "@/lib/resume";

interface RecruiterTldrCardProps {
  settings: SeedSiteSettings;
  flagships: SeedProject[];
}

export function deriveTopStack(
  projects: readonly Pick<SeedProject, "stack">[],
  limit = 8,
): string[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const item of project.stack) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name]) => name);
}

export function RecruiterTldrCard({
  settings,
  flagships,
}: RecruiterTldrCardProps) {
  const resume = resolveResumeHref(settings.resumeUrl);
  const resumeUpdatedLabel = formatResumeUpdatedLabel(settings.resumeUpdatedAt);
  const topStack = deriveTopStack(flagships, 8);
  const resumeProps = resume.isExternal
    ? { target: "_blank" as const, rel: "noopener noreferrer" }
    : {};

  return (
    <section
      data-recruiter-only
      aria-labelledby="recruiter-tldr-heading"
      className="mb-[var(--section-py)] rounded-2xl border border-accent-gold/45 bg-surface p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hud pb-4">
        <div>
          <h2
            id="recruiter-tldr-heading"
            className="font-heading text-xl font-semibold text-primary sm:text-2xl"
          >
            Recruiter Summary (TL;DR)
          </h2>
          <p className="mt-1 text-sm text-muted">
            Fast-scan snapshot of target role, availability, flagship systems, and core stack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <CopyEmailButton email={settings.socials.email} />
          <a
            href={resume.href}
            {...resumeProps}
            data-track-resume="true"
            className="inline-flex min-h-11 flex-col items-center justify-center rounded-xl bg-accent-gold px-5 py-2 text-sm font-medium text-accent-gold-fg transition-transform active:scale-[0.96]"
          >
            <span>
              {resume.isPlaceholder ? "Resume [BLANK: PDF]" : "Download Resume"}
            </span>
            {resumeUpdatedLabel ? (
              <span className="font-mono text-[11px] opacity-85">
                {resumeUpdatedLabel}
              </span>
            ) : null}
          </a>
        </div>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-hud bg-elevated/55 p-4">
          <dt className="font-mono text-xs text-muted">Target role</dt>
          <dd className="mt-1 text-sm font-medium text-primary">
            {settings.openTo} ({settings.location})
          </dd>
        </div>

        <div className="rounded-xl border border-hud bg-elevated/55 p-4">
          <dt className="font-mono text-xs text-muted">Availability</dt>
          <dd className="mt-1 font-mono text-sm text-primary">
            {settings.availability}
          </dd>
        </div>

        <div className="rounded-xl border border-hud bg-elevated/55 p-4 sm:col-span-2">
          <dt className="font-mono text-xs text-muted">Flagship builds</dt>
          <dd className="mt-2">
            <ul className="grid gap-2 sm:grid-cols-3">
              {flagships.map((project) => (
                <li
                  key={project.id}
                  className="rounded-lg border border-hud bg-surface p-3"
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    data-track-project={project.slug}
                    data-track-kind="tldr"
                    className="text-sm font-medium text-primary underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
                  >
                    {project.title.split(":")[0]}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {project.metric ?? project.status}
                  </p>
                </li>
              ))}
            </ul>
          </dd>
        </div>

        <div className="rounded-xl border border-hud bg-elevated/55 p-4 sm:col-span-2">
          <dt className="font-mono text-xs text-muted">Top stack</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">
            {topStack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-hud bg-surface px-2.5 py-1 font-mono text-xs text-primary"
              >
                {tech}
              </span>
            ))}
          </dd>
        </div>
      </dl>
    </section>
  );
}
