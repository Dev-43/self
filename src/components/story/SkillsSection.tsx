import Link from "next/link";
import type { SeedProject, SeedSkill, SeedSkillGroup } from "@/data/seed";

export interface ProvingProjectLink {
  id: string;
  slug: string;
  shortTitle: string;
}

export interface GroupedSkillRow {
  id: string;
  name: string;
  projects: ProvingProjectLink[];
}

export interface SkillGroupBucket {
  group: SeedSkillGroup;
  label: string;
  items: GroupedSkillRow[];
}

const GROUP_ORDER: ReadonlyArray<{
  group: SeedSkillGroup;
  label: string;
}> = [
  { group: "Languages", label: "Languages" },
  { group: "AI", label: "AI & LLM Systems" },
  { group: "Backend", label: "Backend & Infrastructure" },
  { group: "Frontend", label: "Frontend & Tooling" },
  { group: "Security", label: "Security & Authentication" },
];

export function groupSkillsWithProjects(
  skills: readonly SeedSkill[],
  publishedProjects: readonly SeedProject[],
): SkillGroupBucket[] {
  const projectById = new Map(publishedProjects.map((p) => [p.id, p]));

  return GROUP_ORDER.map(({ group, label }) => {
    const groupSkills = skills.filter((s) => s.group === group);

    const items: GroupedSkillRow[] = groupSkills.map((skill) => {
      const matched = new Map<string, SeedProject>();

      for (const projectId of skill.projectIds) {
        const found = projectById.get(projectId);
        if (found) {
          matched.set(found.id, found);
        }
      }

      const lowerSkill = skill.name.toLowerCase();
      for (const project of publishedProjects) {
        if (
          !matched.has(project.id) &&
          project.stack.some((tech) => tech.toLowerCase() === lowerSkill)
        ) {
          matched.set(project.id, project);
        }
      }

      const projects: ProvingProjectLink[] = [...matched.values()].map((p) => ({
        id: p.id,
        slug: p.slug,
        shortTitle: p.title.split(":")[0].trim(),
      }));

      return {
        id: skill.id,
        name: skill.name,
        projects,
      };
    });

    return {
      group,
      label,
      items,
    };
  }).filter((bucket) => bucket.items.length > 0);
}

export function SkillsSection({
  skills,
  projects,
}: {
  skills: SeedSkill[];
  projects: SeedProject[];
}) {
  const buckets = groupSkillsWithProjects(skills, projects);

  return (
    <section
      id="skills"
      aria-labelledby="heading-skills"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div>
        <h2
          id="heading-skills"
          className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
        >
          <span data-lore-only>Status Window / </span>
          <span>Skills</span>
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
          Capabilities linked directly to the shipped codebases and dossiers that prove them.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {buckets.map((bucket) => (
          <div
            key={bucket.group}
            className="rounded-2xl border border-hud bg-surface p-5"
          >
            <h3 className="border-b border-hud pb-3 font-mono text-xs font-medium text-accent-gold">
              {bucket.label}
            </h3>

            <ul className="mt-2 divide-y divide-hud/70">
              {bucket.items.map((skill) => (
                <li
                  key={skill.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 last:pb-0"
                >
                  <span className="text-sm font-medium text-primary">
                    {skill.name}
                  </span>

                  {skill.projects.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {skill.projects.map((proj) => (
                        <Link
                          key={proj.id}
                          href={`/projects/${proj.slug}`}
                          className="relative inline-flex min-h-8 items-center rounded-md border border-hud bg-elevated/75 px-2.5 py-1 font-mono text-xs text-primary underline decoration-accent-blue underline-offset-4 transition-colors after:absolute after:-inset-1 after:content-[''] hover:border-accent-blue hover:text-accent-blue"
                        >
                          {proj.shortTitle}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <span className="font-mono text-xs text-muted">
                      Core coursework
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
