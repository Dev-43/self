const CROSS_COORDS = [
  { x: 96, y: 64 },
  { x: 288, y: 64 },
  { x: 480, y: 64 },
  { x: 672, y: 64 },
  { x: 192, y: 160 },
  { x: 384, y: 160 },
  { x: 576, y: 160 },
  { x: 96, y: 256 },
  { x: 288, y: 256 },
  { x: 480, y: 256 },
  { x: 672, y: 256 },
] as const;

export function HudBackdrop() {
  return (
    <div
      data-lore-only
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl"
    >
      {/* Subtle diagonal ambient spotlight */}
      <div
        className="absolute -left-24 -top-24 h-96 w-[36rem] -rotate-12 rounded-full opacity-80"
        style={{
          background:
            "radial-gradient(ellipse at center, color-mix(in srgb, var(--accent-blue) 11%, transparent) 0%, color-mix(in srgb, var(--accent-gold) 5%, transparent) 42%, transparent 72%)",
        }}
      />

      {/* Static Bruno-style coordinate grid with x markers (desktop only) */}
      <svg
        viewBox="0 0 768 320"
        className="hidden h-full w-full opacity-45 md:block"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="pf-hud-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="var(--border-hud)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="768" height="320" fill="url(#pf-hud-grid)" />
        {CROSS_COORDS.map(({ x, y }) => (
          <g
            key={`${x}-${y}`}
            stroke="var(--text-muted)"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeLinecap="round"
          >
            <line x1={x - 3.5} y1={y - 3.5} x2={x + 3.5} y2={y + 3.5} />
            <line x1={x + 3.5} y1={y - 3.5} x2={x - 3.5} y2={y + 3.5} />
          </g>
        ))}
      </svg>
    </div>
  );
}
