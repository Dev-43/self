import { SafeMarkdown } from "@/components/projects/SafeMarkdown";
import type { SeedWriteup } from "@/data/seed";
import { HowIThinkList, type RenderedWriteupItem } from "./HowIThinkList";

export async function HowIThinkSection({
  writeups,
}: {
  writeups: SeedWriteup[];
}) {
  const renderedItems: RenderedWriteupItem[] = writeups.map((item, idx) => ({
    id: item.id,
    orderLabel: String(idx + 1).padStart(2, "0"),
    title: item.title,
    body: <SafeMarkdown source={item.bodyMd} />,
  }));

  return (
    <section
      id="writeups"
      aria-labelledby="heading-writeups"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div>
        <h2
          id="heading-writeups"
          className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
        >
          <span data-lore-only>How I Think / </span>
          <span>Write-ups</span>
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
          Short engineering notes on architecture decisions, failure modes, and rejected alternatives.
        </p>
      </div>

      <div className="mt-5">
        {renderedItems.length > 0 ? (
          <HowIThinkList items={renderedItems} />
        ) : (
          <div className="divide-y divide-hud border-y border-hud">
            <div className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <span className="font-mono text-xs text-muted">01</span>
              <p className="flex-1 pl-3 font-mono text-xs text-muted sm:text-sm">
                [BLANK: decision &amp; failure write-ups authored in /admin]
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
