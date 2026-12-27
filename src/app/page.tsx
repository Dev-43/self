import { ContactSection } from "@/components/contact/ContactSection";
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
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo";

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

  const personJsonLd = serializeJsonLd(buildPersonJsonLd(settings));

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[var(--container-max)] px-4 pb-12 pt-24 sm:px-6 md:pb-20 lg:px-8 xl:pl-40"
    >
      <script type="application/ld+json">{personJsonLd}</script>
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

      <ContactSection settings={settings} />

      <SiteFooter settings={settings} />
    </main>
  );
}
