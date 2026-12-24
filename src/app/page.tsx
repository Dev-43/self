import { HeroStatusWindow } from "@/components/hero/HeroStatusWindow";
import { RecruiterTldrCard } from "@/components/hero/RecruiterTldrCard";
import { ReturnByCheckpointLoop } from "@/components/hero/ReturnByCheckpointLoop";
import { InitiativeSection } from "@/components/projects/InitiativeSection";
import { TrainingGroundsSection } from "@/components/projects/TrainingGroundsSection";
import { SignalBentoSection } from "@/components/signal/SignalBentoSection";
import { ArcsTimelineSection } from "@/components/story/ArcsTimelineSection";
import { BountyBoardSection } from "@/components/story/BountyBoardSection";
import { SkillsSection } from "@/components/story/SkillsSection";
import {
  getFlagshipProjects,
  getGithubSignal,
  getPublishedHackathons,
  getPublishedProjects,
  getPublishedTimeline,
  getSiteSettings,
  getSkills,
} from "@/lib/content";
import { PUBLIC_SECTIONS } from "@/lib/sections";

export default async function Home() {
  const [
    settings,
    flagships,
    allProjects,
    githubSignal,
    hackathons,
    timelineItems,
    skills,
  ] = await Promise.all([
    getSiteSettings(),
    getFlagshipProjects(),
    getPublishedProjects(),
    getGithubSignal(),
    getPublishedHackathons(),
    getPublishedTimeline(),
    getSkills(),
  ]);

  const renderedIds = new Set([
    "hero",
    "projects",
    "signal",
    "hackathons",
    "timeline",
    "skills",
  ]);
  const placeholderSections = PUBLIC_SECTIONS.filter(
    (s) => !renderedIds.has(s.id),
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

      <BountyBoardSection hackathons={hackathons} projects={allProjects} />

      <ArcsTimelineSection
        timelineItems={timelineItems}
        projects={allProjects}
        hackathons={hackathons}
      />

      <SkillsSection skills={skills} projects={allProjects} />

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
