import Link from "next/link";
import type { SeedHackathon, SeedProject } from "@/data/seed";
import { resolveSafeUrl } from "@/lib/urls";

interface BountyBoardSectionProps {
  hackathons: SeedHackathon[];
  projects: SeedProject[];
}

function eventMonogram(eventName: string): string {
  const words = eventName
    .replace(/[^A-Za-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "HK";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function BountyBoardSection({
  hackathons,
  projects,
}: BountyBoardSectionProps) {
  const projectById = new Map(projects.map((p) => [p.id, p]));

  return (
    <section
      id="hackathons"
      aria-labelledby="heading-hackathons"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            id="heading-hackathons"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>Bounty Board / </span>
            <span>Hackathons</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
            National engineering finals and rapid hackathon prototypes shipped solo and in teams.
          </p>
        </div>

        <p data-lore-only className="font-aside text-lg text-accent-gold">
          Shipped under the clock.
        </p>
      </div>

      <ol className="relative mt-6 space-y-5 before:absolute before:bottom-4 before:left-5 before:top-4 before:w-px before:bg-hud">
        {hackathons.map((item) => {
          const linkedProject = item.projectId
            ? projectById.get(item.projectId) ?? null
            : null;
          const proofLink = resolveSafeUrl(item.proofUrl);

          return (
            <li key={item.id} className="relative pl-14">
              {/* Circular original monogram node (maazx style, zero copyrighted logos) */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-hud bg-elevated font-mono text-xs font-medium text-accent-gold"
              >
                {eventMonogram(item.event)}
              </span>

              <article className="rounded-2xl border border-hud bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-muted">
                      {item.organiser} ({item.date})
                    </p>
                    <h3 className="mt-1 font-heading text-xl font-semibold text-primary">
                      {item.event}
                    </h3>
                  </div>

                  <span className="inline-flex min-h-7 items-center rounded-lg border border-accent-gold/45 bg-elevated px-3 py-1 font-mono text-xs font-medium text-accent-gold">
                    {item.result}
                  </span>
                </div>

                {item.crew.length > 0 ? (
                  <p className="mt-3 font-mono text-xs text-muted">
                    Crew: {item.crew.join(", ")}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {linkedProject ? (
                    <Link
                      href={`/projects/${linkedProject.slug}`}
                      className="inline-flex min-h-10 items-center rounded-[10px] bg-elevated px-3.5 py-2 font-mono text-xs font-medium text-primary underline decoration-accent-gold decoration-2 underline-offset-4 transition-colors hover:border-accent-gold active:scale-[0.96]"
                    >
                      Project: {linkedProject.title.split(":")[0]}
                    </Link>
                  ) : null}

                  {proofLink ? (
                    <a
                      href={proofLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center rounded-[10px] border border-hud px-3.5 py-2 font-mono text-xs text-muted transition-colors hover:border-accent-blue hover:bg-elevated hover:text-primary active:scale-[0.96]"
                    >
                      Proof / Repository
                    </a>
                  ) : null}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
