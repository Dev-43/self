import { HeroStatusWindow } from "@/components/hero/HeroStatusWindow";
import { RecruiterTldrCard } from "@/components/hero/RecruiterTldrCard";
import { ReturnByCheckpointLoop } from "@/components/hero/ReturnByCheckpointLoop";
import { InitiativeSection } from "@/components/projects/InitiativeSection";
import { TrainingGroundsSection } from "@/components/projects/TrainingGroundsSection";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SignalBentoSection } from "@/components/signal/SignalBentoSection";
import { ArcsTimelineSection } from "@/components/story/ArcsTimelineSection";
import { BountyBoardSection } from "@/components/story/BountyBoardSection";
import { CurrentlyBuildingStrip } from "@/components/story/CurrentlyBuildingStrip";
import { HowIThinkSection } from "@/components/story/HowIThinkSection";
import { SkillsSection } from "@/components/story/SkillsSection";
import {
  getFlagshipProjects,
  getGithubSignal,
  getPublishedHackathons,
  getPublishedProjects,
  getPublishedTimeline,
  getPublishedWriteups,
  getSiteSettings,
  getSkills,
} from "@/lib/content";

export default async function Home() {
  const [
    settings,
    flagships,
    allProjects,
    githubSignal,
    hackathons,
    timelineItems,
    skills,
    writeups,
  ] = await Promise.all([
    getSiteSettings(),
    getFlagshipProjects(),
    getPublishedProjects(),
    getGithubSignal(),
    getPublishedHackathons(),
    getPublishedTimeline(),
    getSkills(),
    getPublishedWriteups(),
  ]);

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

      <HowIThinkSection writeups={writeups} />

      <CurrentlyBuildingStrip settings={settings} />

      <section
        id="contact"
        aria-labelledby="heading-contact"
        className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
      >
        <h2
          id="heading-contact"
          className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
        >
          <span data-lore-only>Send a Message / </span>
          <span>Contact</span>
        </h2>
        <p className="mt-2 font-mono text-xs text-muted">
          Terminal contact form lands in Phase 6 — reach out directly at{" "}
          <a
            href={`mailto:${settings.socials.email}`}
            className="text-primary underline decoration-accent-gold underline-offset-4"
          >
            {settings.socials.email}
          </a>
          .
        </p>
      </section>

      <SiteFooter settings={settings} />
    </main>
  );
}
