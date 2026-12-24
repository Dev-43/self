import type { SeedProject } from "@/data/seed";
import { InitiativeWebLines } from "./InitiativeWebLines";
import { ProjectCard } from "./ProjectCard";

interface InitiativeSectionProps {
  flagships: SeedProject[];
}

export function InitiativeSection({ flagships }: InitiativeSectionProps) {
  const colsClass =
    flagships.length === 2
      ? "lg:grid-cols-2"
      : flagships.length >= 4
        ? "md:grid-cols-2 xl:grid-cols-4"
        : "lg:grid-cols-3";

  return (
    <section
      id="projects"
      aria-labelledby="heading-projects"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            id="heading-projects"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>The Initiative / </span>
            <span>Flagship Projects</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
            End-to-end agentic AI, sandbox verification, and developer tooling builds.
          </p>
        </div>

        <p
          data-lore-only
          className="font-aside text-lg text-accent-gold"
        >
          Open any mission dossier for architecture &amp; trade-offs.
        </p>
      </div>

      <InitiativeWebLines count={flagships.length} />

      <div className={`pf-card-list mt-5 grid gap-5 lg:mt-1 ${colsClass}`}>
        {flagships.map((project) => (
          <div key={project.id} className="min-w-0">
            <ProjectCard
              project={project}
              variant="flagship"
              showDossierLink
            />
          </div>
        ))}
      </div>
    </section>
  );
}
