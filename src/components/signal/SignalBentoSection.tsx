import Link from "next/link";
import type { SeedProject, SeedSiteSettings } from "@/data/seed";
import type { GithubSignalData, PublicGithubRepo } from "@/lib/content";
import { resolveSafeUrl } from "@/lib/urls";
import { ContributionMesh } from "./ContributionMesh";

interface SignalBentoSectionProps {
  signal: GithubSignalData;
  projects: SeedProject[];
  settings: SeedSiteSettings;
  statusLabel?: string | null;
}

const THIRTY_DAYS_MS = 30 * 86_400_000;

export function isRepoCreatedRecently(
  createdAtIso: string,
  referenceIso: string,
): boolean {
  const createdMs = Date.parse(createdAtIso);
  const refMs = Date.parse(referenceIso);
  if (Number.isNaN(createdMs) || Number.isNaN(refMs)) {
    return false;
  }
  const ageMs = refMs - createdMs;
  return ageMs >= 0 && ageMs < THIRTY_DAYS_MS;
}

export function SignalBentoSection({
  signal,
  projects,
  settings,
  statusLabel,
}: SignalBentoSectionProps) {
  const projectById = new Map(projects.map((p) => [p.id, p]));

  const fallbackRepos: PublicGithubRepo[] = projects
    .filter((p) => p.githubRepo && p.sourceUrl)
    .slice(0, 4)
    .map((p) => ({
      id: p.id,
      name: p.githubRepo?.split("/")[1] ?? p.slug,
      description: p.summary,
      language: p.stack[0] ?? null,
      stars: 0,
      pushedAt: signal.snapshot.fetchedAt,
      createdAt: "2025-01-01T00:00:00.000Z",
      url: p.sourceUrl ?? settings.socials.github,
      promotedProjectId: p.tier === "flagship" ? p.id : null,
    }));

  const activeRepos = signal.repos.length > 0 ? signal.repos : fallbackRepos;
  const topNewRepos = activeRepos.slice(0, 4);

  const flaggedItems =
    signal.repos.length > 0
      ? signal.repos
          .filter((r) => r.promotedProjectId && projectById.has(r.promotedProjectId))
          .map((r) => ({
            repoName: r.name,
            project: projectById.get(r.promotedProjectId!)!,
          }))
      : [];

  const resolvedFlagged =
    flaggedItems.length > 0
      ? flaggedItems
      : projects
          .filter((p) => p.tier === "flagship")
          .slice(0, 3)
          .map((p) => ({
            repoName: p.githubRepo?.split("/")[1] ?? p.slug,
            project: p,
          }));

  const githubUrl =
    resolveSafeUrl(settings.socials.github)?.href ??
    "https://github.com/Dev-43";
  const linkedinUrl =
    resolveSafeUrl(settings.socials.linkedin)?.href ??
    "https://www.linkedin.com/in/devesh-dolas4353";

  return (
    <section
      id="signal"
      aria-labelledby="heading-signal"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            id="heading-signal"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>Signal / </span>
            <span>GitHub Activity</span>
          </h2>
          <p className="mt-1.5 text-sm text-muted sm:text-base">
            Daily contribution cadence, recent repositories, and promoted flagship codebases.
          </p>
        </div>

        {statusLabel ? (
          <p className="font-mono text-xs text-muted tabular-nums">
            {statusLabel}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-6 lg:grid-cols-12">
        {/* Tile 1: Contribution Mesh */}
        <div className="rounded-2xl border border-hud bg-surface p-5 md:col-span-6 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-medium text-primary">
              Contribution Mesh
            </h3>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-primary underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
            >
              github.com/Dev-43
            </a>
          </div>
          <ContributionMesh
            contributions={signal.snapshot.contributions}
            referenceIso={signal.snapshot.fetchedAt}
          />
        </div>

        {/* Tile 2: Totals & Streak */}
        <div className="flex flex-col justify-between rounded-2xl border border-hud bg-surface p-5 md:col-span-6 lg:col-span-4">
          <h3 className="font-mono text-xs font-medium text-primary">
            Output &amp; Cadence
          </h3>

          <dl className="my-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-hud bg-elevated/65 p-3.5">
              <dt className="font-mono text-xs text-muted">Past year</dt>
              <dd className="mt-1 font-heading text-3xl font-semibold text-primary tabular-nums">
                {signal.snapshot.totalYear > 0
                  ? signal.snapshot.totalYear
                  : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-hud bg-elevated/65 p-3.5">
              <dt className="font-mono text-xs text-muted">Active streak</dt>
              <dd className="mt-1 font-heading text-3xl font-semibold text-accent-gold tabular-nums">
                {signal.snapshot.streak > 0
                  ? `${signal.snapshot.streak}d`
                  : "—"}
              </dd>
            </div>
          </dl>

          <p className="font-mono text-xs text-muted">
            Synced daily via read-only GitHub GraphQL cron (03:00 IST).
          </p>
        </div>

        {/* Tile 3: Recent / New Repos (top 4 by push) */}
        <div className="rounded-2xl border border-hud bg-surface p-5 md:col-span-3 lg:col-span-5">
          <h3 className="font-mono text-xs font-medium text-primary">
            Recent Repositories
          </h3>
          <ul className="mt-3 divide-y divide-hud">
            {topNewRepos.map((repo) => {
              const safeRepoUrl = resolveSafeUrl(repo.url)?.href ?? githubUrl;
              const isNew = isRepoCreatedRecently(
                repo.createdAt,
                signal.snapshot.fetchedAt,
              );
              return (
                <li key={repo.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={safeRepoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="truncate font-mono text-xs font-medium text-primary underline decoration-accent-blue underline-offset-4 hover:text-accent-blue"
                    >
                      {repo.name}
                    </a>
                    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px]">
                      {isNew ? (
                        <span className="rounded border border-accent-gold/60 bg-elevated px-1.5 py-0.5 text-accent-gold">
                          NEW
                        </span>
                      ) : null}
                      {repo.language ? (
                        <span className="text-muted">{repo.language}</span>
                      ) : null}
                    </div>
                  </div>
                  {repo.description ? (
                    <p className="mt-1 line-clamp-1 text-xs text-muted">
                      {repo.description}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Tile 4: Flagged (repos promoted to projects) */}
        <div className="rounded-2xl border border-hud bg-surface p-5 md:col-span-3 lg:col-span-4">
          <h3 className="font-mono text-xs font-medium text-primary">
            Flagged Codebases
          </h3>
          <ul className="mt-3 space-y-2.5">
            {resolvedFlagged.map(({ repoName, project }) => (
              <li
                key={project.id}
                className="rounded-xl border border-hud bg-elevated/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="truncate text-sm font-medium text-primary underline decoration-accent-gold underline-offset-4 hover:text-accent-gold"
                  >
                    {project.title.split(":")[0]}
                  </Link>
                  <span className="font-mono text-[11px] text-muted">
                    {repoName}
                  </span>
                </div>
                {project.metric ? (
                  <p className="mt-1 truncate font-mono text-xs text-muted">
                    {project.metric.replaceAll(" · ", " / ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        {/* Tile 5: LinkedIn + Direct Email */}
        <div className="flex flex-col gap-4 md:col-span-6 lg:col-span-3">
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-20 flex-1 flex-col justify-between rounded-2xl border border-hud bg-surface p-5 transition-colors hover:border-accent-blue hover:bg-elevated"
          >
            <span className="font-mono text-xs text-muted">LinkedIn</span>
            <span className="mt-2 text-sm font-medium text-primary underline decoration-accent-blue underline-offset-4">
              in/devesh-dolas4353
            </span>
          </a>

          <a
            href={`mailto:${settings.socials.email}`}
            className="flex min-h-20 flex-1 flex-col justify-between rounded-2xl border border-hud bg-surface p-5 transition-colors hover:border-accent-gold hover:bg-elevated"
          >
            <span className="font-mono text-xs text-muted">Direct Email</span>
            <span className="mt-2 truncate font-mono text-xs font-medium text-primary underline decoration-accent-gold underline-offset-4">
              {settings.socials.email}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
