import { TokenPreview } from "@/components/shell/TokenPreview";
import { getSiteSettings } from "@/lib/content";
import { PUBLIC_SECTIONS } from "@/lib/sections";

export default async function Home() {
  const settings = await getSiteSettings();
  const placeholderSections = PUBLIC_SECTIONS.filter((s) => s.id !== "hero");

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[var(--container-max)] px-4 pb-28 pt-28 sm:px-6 lg:px-8 xl:pl-40"
    >
      <section id="hero" className="scroll-mt-28 pb-[var(--section-py)]">
        <header className="mb-8">
          <p className="font-mono text-xs text-muted">
            <span data-lore-only>Status Window / </span>
            <span>Hero</span>
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-primary sm:text-5xl">
            {settings.name}
          </h1>
          <p className="mt-3 max-w-xl text-base text-muted sm:text-lg">
            {settings.valueLine}
          </p>
        </header>
        <TokenPreview />
      </section>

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
            Section anchor ready — content lands in Phases 2–6.
          </p>
        </section>
      ))}
    </main>
  );
}
