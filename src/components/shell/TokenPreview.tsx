import { contrastRatio, LOCKED_TOKENS } from "@/lib/contrast";

const CONTRAST_CHECKS = [
  {
    label: "--text-primary on --bg-canvas",
    dark: contrastRatio(LOCKED_TOKENS.dark.textPrimary, LOCKED_TOKENS.dark.bgCanvas),
    light: contrastRatio(LOCKED_TOKENS.light.textPrimary, LOCKED_TOKENS.light.bgCanvas),
  },
  {
    label: "--text-muted on --bg-surface",
    dark: contrastRatio(LOCKED_TOKENS.dark.textMuted, LOCKED_TOKENS.dark.bgSurface),
    light: contrastRatio(LOCKED_TOKENS.light.textMuted, LOCKED_TOKENS.light.bgSurface),
  },
  {
    label: "--accent-gold on --bg-surface",
    dark: contrastRatio(LOCKED_TOKENS.dark.accentGold, LOCKED_TOKENS.dark.bgSurface),
    light: contrastRatio(LOCKED_TOKENS.light.accentGold, LOCKED_TOKENS.light.bgSurface),
  },
  {
    label: "CTA text on --accent-gold",
    dark: contrastRatio(LOCKED_TOKENS.dark.accentGoldFg, LOCKED_TOKENS.dark.accentGold),
    light: contrastRatio(LOCKED_TOKENS.light.accentGoldFg, LOCKED_TOKENS.light.accentGold),
  },
  {
    label: "--status-error on --bg-surface",
    dark: contrastRatio(LOCKED_TOKENS.dark.statusError, LOCKED_TOKENS.dark.bgSurface),
    light: contrastRatio(LOCKED_TOKENS.light.statusError, LOCKED_TOKENS.light.bgSurface),
  },
] as const;

export function TokenPreview() {
  return (
    <section
      aria-labelledby="token-preview-heading"
      className="rounded-xl border border-hud bg-surface p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-hud pb-4">
        <div>
          <h2
            id="token-preview-heading"
            className="font-heading text-2xl font-semibold text-primary"
          >
            <span data-lore-only>Status Window / </span>
            <span>Visual System Tokens</span>
          </h2>
          <p className="mt-1 text-sm text-muted">
            Locked dark tactical HUD and warm archival-paper palettes verified against WCAG AA.
          </p>
        </div>
        <p
          data-lore-only
          className="font-aside text-lg text-accent-gold"
        >
          Checkpoint A foundation ready.
        </p>
        <p
          data-recruiter-only
          className="font-mono text-xs text-muted"
        >
          Recruiter View active (lore hidden)
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-hud bg-canvas p-4">
          <p className="font-mono text-xs text-muted">--bg-canvas</p>
          <p className="mt-1 text-sm font-medium text-primary">Primary Canvas</p>
        </div>
        <div className="rounded-lg border border-hud bg-surface p-4">
          <p className="font-mono text-xs text-muted">--bg-surface</p>
          <p className="mt-1 text-sm font-medium text-primary">Card &amp; Dossier Surface</p>
        </div>
        <div className="rounded-lg border border-hud bg-elevated p-4">
          <p className="font-mono text-xs text-muted">--bg-elevated</p>
          <p className="mt-1 text-sm font-medium text-primary">Elevated Strip &amp; Code</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="min-h-10 rounded-lg bg-accent-gold px-4 py-2 text-sm font-medium text-accent-gold-fg transition-transform active:scale-[0.96]"
        >
          Verified Primary CTA
        </button>
        <a
          href="#token-preview-heading"
          className="inline-flex min-h-10 items-center rounded-lg border border-hud bg-elevated px-4 py-2 text-sm font-medium text-primary underline decoration-accent-blue decoration-2 underline-offset-4 transition-colors hover:border-accent-blue"
        >
          Interactive Focus Link
        </a>
        <span className="inline-flex min-h-10 items-center rounded-lg border border-hud px-3 py-1.5 font-mono text-xs text-status-error">
          Failure state (--status-error)
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-hud bg-elevated p-3.5">
          <p className="font-mono text-xs text-muted">Newsreader (500/600/700)</p>
          <p className="mt-1 font-heading text-lg font-semibold text-primary">
            The Initiative
          </p>
        </div>
        <div className="rounded-lg border border-hud bg-elevated p-3.5">
          <p className="font-mono text-xs text-muted">Plus Jakarta Sans (400/500/600)</p>
          <p className="mt-1 font-sans text-sm font-medium text-primary">
            Agentic AI and LLM systems
          </p>
        </div>
        <div className="rounded-lg border border-hud bg-elevated p-3.5">
          <p className="font-mono text-xs text-muted">JetBrains Mono (400/500)</p>
          <p className="mt-1 font-mono text-sm text-accent-blue tabular-nums">
            status: verified · 146 tests
          </p>
        </div>
        <div data-lore-only className="rounded-lg border border-hud bg-elevated p-3.5">
          <p className="font-mono text-xs text-muted">Caveat (500, lore aside)</p>
          <p className="mt-1 font-aside text-lg text-accent-gold">
            Return by checkpoint
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-hud font-mono text-xs text-muted">
              <th className="py-2 pr-4 font-normal">Token pair</th>
              <th className="py-2 pr-4 font-normal">Dark ratio</th>
              <th className="py-2 font-normal">Light ratio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hud font-mono text-xs tabular-nums">
            {CONTRAST_CHECKS.map((row) => (
              <tr key={row.label}>
                <td className="py-2.5 pr-4 text-primary">{row.label}</td>
                <td className="py-2.5 pr-4 text-accent-gold">
                  {row.dark.toFixed(2)}:1 AA
                </td>
                <td className="py-2.5 text-accent-gold">
                  {row.light.toFixed(2)}:1 AA
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
