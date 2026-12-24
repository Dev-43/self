import { HeroStatusWindow } from "@/components/hero/HeroStatusWindow";
import { RecruiterTldrCard } from "@/components/hero/RecruiterTldrCard";
import { ReturnByCheckpointLoop } from "@/components/hero/ReturnByCheckpointLoop";
import { InitiativeSection } from "@/components/projects/InitiativeSection";
import { TrainingGroundsSection } from "@/components/projects/TrainingGroundsSection";
import { SignalBentoSection } from "@/components/signal/SignalBentoSection";
import {
  getFlagshipProjects,
  getGithubSignal,
  getPublishedProjects,
  getSiteSettings,
} from "@/lib/content";
import { PUBLIC_SECTIONS } from "@/lib/sections";

export default async function Home() {
  const [settings, flagships, allProjects, githubSignal] = await Promise.all([
    getSiteSettings(),
    getFlagshipProjects(),
    getPublishedProjects(),
    getGithubSignal(),
  ]);
  const placeholderSections = PUBLIC_SECTIONS.filter(
    (s) => s.id !== "hero" && s.id !== "projects" && s.id !== "signal",
  );

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[var(--container-max)] px-4 pb-12 pt-24 sm:px-6 md:pb-20 lg:px-8 xl:pl-40"
    >
      <section
        id="hero"
        aria-label="Hero"
        className="scroll-mt-28 pb-[var(--section-py)]"
      >
        <HeroStatusWindow
          settings={settings}
          visualSlot={<ReturnByCheckpointLoop />}
        />
      </section>

      <RecruiterTldrCard settings={settings} flagships={flagships} />

      <InitiativeSection flagships={flagships} />

      <TrainingGroundsSection projects={allProjects} />

      <SignalBentoSection
        signal={githubSignal}
        projects={allProjects}
        settings={settings}
      />

      {placeholderSections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`heading-${section.id}`}
          className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
        >
          <h2
            id={`heading-${section.id}`}
            className="font-heading text-2xl font-semibold text-primary"
          >
            <span data-lore-only>{section.themedLabel} / </span>
            <span>{section.plainLabel}</span>
          </h2>
          <p className="mt-2 font-mono text-xs text-muted">
            Section anchor ready — content lands in Phases 4–6.
          </p>
        </section>
      ))}
    </main>
  );
}
