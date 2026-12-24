import Link from "next/link";
import type { SeedSiteSettings } from "@/data/seed";

export function CurrentlyBuildingStrip({
  settings,
}: {
  settings: SeedSiteSettings;
}) {
  return (
    <section
      id="currently-building"
      aria-labelledby="heading-currently-building"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="rounded-2xl border border-hud bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hud pb-4">
          <h2
            id="heading-currently-building"
            className="font-heading text-xl font-semibold text-primary sm:text-2xl"
          >
            Currently Building
          </h2>

          <Link
            href="/uses"
            className="inline-flex min-h-9 items-center rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-primary underline decoration-accent-blue underline-offset-4 transition-colors hover:border-accent-blue"
          >
            Tools &amp; setup (/uses)
          </Link>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-hud bg-elevated/60 p-4">
            <dt className="font-mono text-xs text-accent-gold">Now building</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-primary">
              {settings.nowBuilding}
            </dd>
          </div>

          <div className="rounded-xl border border-hud bg-elevated/60 p-4">
            <dt className="font-mono text-xs text-accent-blue">Now learning</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-primary">
              {settings.nowLearning}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
