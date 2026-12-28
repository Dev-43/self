import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgentTraceReplay } from "@/components/projects/AgentTraceReplay";
import { MermaidDiagram } from "@/components/projects/MermaidDiagram";
import { SafeMarkdown } from "@/components/projects/SafeMarkdown";
import { StatusBadge } from "@/components/projects/StatusBadge";
import { SEED_PROJECTS } from "@/data/seed";
import { parseAgentTrace } from "@/lib/agent-trace";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import { DEFAULT_PROJECT_MERMAID } from "@/lib/markdown-safety";
import { resolveSafeUrl } from "@/lib/urls";

interface DossierPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: DossierPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found | Devesh Dolas",
    };
  }

  const pageTitle = `${project.title} | Devesh Dolas`;
  const canonicalPath = `/projects/${project.slug}`;

  return {
    title: pageTitle,
    description: project.summary,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: canonicalPath,
      title: pageTitle,
      description: project.summary,
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: project.summary,
    },
  };
}

export default async function ProjectDossierPage({ params }: DossierPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const sourceLink = resolveSafeUrl(project.sourceUrl);
  const liveLink = resolveSafeUrl(project.liveUrl);
  const demoLink = resolveSafeUrl(project.demoUrl);
  const hasEmbeddedMermaid = Boolean(project.dossierMd?.includes("```mermaid"));
  const fallbackMermaid = DEFAULT_PROJECT_MERMAID[project.slug] ?? null;
  const versionEntries = project.versions
    ? Object.entries(project.versions)
    : [];
  const seedTrace = SEED_PROJECTS.find((p) => p.slug === project.slug)?.trace;
  const traceSteps =
    parseAgentTrace(project.trace) ?? parseAgentTrace(seedTrace);

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"
    >
      <div className="mb-6">
        <Link
          href="/#projects"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-hud bg-surface px-3.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent-blue hover:text-primary"
        >
          <span>Back to projects</span>
        </Link>
      </div>

      <header className="rounded-2xl border border-hud bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted">
            <span data-lore-only>Mission Dossier / </span>
            <span>Case Study</span>
          </p>
          <StatusBadge status={project.status} />
        </div>

        <h1 className="mt-3 font-heading text-3xl font-semibold text-primary sm:text-4xl">
          {project.title}
        </h1>

        {project.metric ? (
          <p className="mt-4 inline-block rounded-lg border border-accent-gold/40 bg-elevated px-3 py-1.5 font-mono text-xs text-primary">
            {project.metric.replaceAll(" · ", " / ")}
          </p>
        ) : null}
      </header>

      <div className="mt-6 space-y-6">
        {/* 1. Mission */}
        <section
          aria-labelledby="dossier-mission"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-mission"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>01. Mission / </span>
            <span>Summary</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-primary/90 sm:text-base">
            {project.summary}
          </p>
        </section>

        {/* 2. Threat */}
        <section
          aria-labelledby="dossier-threat"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-threat"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>02. Threat / </span>
            <span>Problem</span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
            {project.problem ?? "[BLANK: problem statement in owner words]"}
          </p>
        </section>

        {/* 3. Approach */}
        <section
          aria-labelledby="dossier-approach"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-approach"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>03. Approach / </span>
            <span>Engineering &amp; Trade-offs</span>
          </h2>
          {project.approach ? (
            <p className="mt-2.5 text-sm leading-relaxed text-primary/90 sm:text-base">
              {project.approach}
            </p>
          ) : (
            <p className="mt-2.5 text-sm text-muted">
              [BLANK: engineering decisions and rejected alternatives]
            </p>
          )}

          {project.dossierMd ? (
            <div className="mt-4 border-t border-hud pt-4">
              <SafeMarkdown source={project.dossierMd} />
            </div>
          ) : null}
        </section>

        {/* 4. Architecture */}
        <section
          aria-labelledby="dossier-architecture"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-architecture"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>04. Architecture / </span>
            <span>System Flow</span>
          </h2>
          <div className="mt-3">
            {hasEmbeddedMermaid ? (
              <p className="font-mono text-xs text-muted">
                Rendered inline in Approach notes above.
              </p>
            ) : fallbackMermaid ? (
              <MermaidDiagram chart={fallbackMermaid} />
            ) : (
              <p className="font-mono text-xs text-muted">
                [BLANK: architecture Mermaid flowchart pending]
              </p>
            )}
          </div>

          {traceSteps ? (
            <div className="mt-5">
              <AgentTraceReplay steps={traceSteps} />
            </div>
          ) : null}
        </section>

        {/* 5. Suit upgrades */}
        <section
          aria-labelledby="dossier-upgrades"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-upgrades"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>05. Suit Upgrades / </span>
            <span>Iterations</span>
          </h2>
          {versionEntries.length > 0 ? (
            <dl className="mt-3 space-y-3">
              {versionEntries.map(([version, note]) => (
                <div
                  key={version}
                  className="rounded-xl border border-hud bg-elevated/60 p-3.5"
                >
                  <dt className="inline-block rounded border border-accent-blue/70 bg-surface px-2 py-0.5 font-mono text-xs font-medium text-primary">
                    {version}
                  </dt>
                  <dd className="mt-1 text-sm text-primary/90">{note}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2.5 font-mono text-xs text-muted">
              [BLANK: Mk1 / Mk2 iteration history pending]
            </p>
          )}
        </section>

        {/* 6. Outcome */}
        <section
          aria-labelledby="dossier-outcome"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-outcome"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>06. Outcome / </span>
            <span>Results &amp; Demo</span>
          </h2>
          {project.metric ? (
            <p className="mt-2.5 font-mono text-xs text-accent-gold">
              Key metric: {project.metric.replaceAll(" · ", " / ")}
            </p>
          ) : null}
          <p className="mt-2 text-sm leading-relaxed text-primary/90 sm:text-base">
            {project.result ?? "[BLANK: outcome and measurable impact]"}
          </p>
          {demoLink ? (
            <div className="mt-4">
              <a
                href={demoLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-xl border border-accent-blue/50 bg-elevated px-4 py-2 font-mono text-xs text-primary underline decoration-accent-blue underline-offset-4 hover:border-accent-blue"
              >
                Watch demo recording
              </a>
            </div>
          ) : null}
        </section>

        {/* 7. Stack */}
        <section
          aria-labelledby="dossier-stack"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-stack"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>07. Stack / </span>
            <span>Technologies</span>
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-lg border border-hud bg-elevated/70 px-3 py-1 font-mono text-xs text-primary"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>

        {/* 8. Links */}
        <section
          aria-labelledby="dossier-links"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-links"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>08. Links / </span>
            <span>Artifacts</span>
          </h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {liveLink ? (
              <a
                href={liveLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-xl bg-accent-gold px-4 py-2 text-sm font-medium text-accent-gold-fg transition-transform active:scale-[0.96]"
              >
                Open live deployment
              </a>
            ) : null}
            {sourceLink ? (
              <a
                href={sourceLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-xl border border-hud bg-elevated px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-accent-blue active:scale-[0.96]"
              >
                Source repository
              </a>
            ) : null}
            {demoLink ? (
              <a
                href={demoLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-xl border border-hud bg-elevated px-4 py-2 text-sm font-medium text-primary transition-colors hover:border-accent-blue active:scale-[0.96]"
              >
                Demo video
              </a>
            ) : null}
            {!liveLink && !sourceLink && !demoLink ? (
              <p className="font-mono text-xs text-muted">
                [BLANK: external links pending]
              </p>
            ) : null}
          </div>
        </section>

        {/* 9. What's next */}
        <section
          aria-labelledby="dossier-next"
          className="rounded-2xl border border-hud bg-surface p-6"
        >
          <h2
            id="dossier-next"
            className="font-heading text-xl font-semibold text-primary"
          >
            <span data-lore-only>09. What&apos;s Next / </span>
            <span>Future Work</span>
          </h2>
          <p className="mt-2.5 text-sm text-muted sm:text-base">
            [BLANK: what I&apos;d build or change next in owner words]
          </p>
        </section>
      </div>
    </main>
  );
}
