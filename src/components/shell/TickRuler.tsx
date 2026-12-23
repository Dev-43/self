const TICKS = Array.from({ length: 25 }, (_, index) => index);

export function TickRuler() {
  return (
    <div
      data-lore-only
      aria-hidden="true"
      className="pointer-events-none fixed top-1.5 left-1/2 z-40 -translate-x-1/2"
    >
      <div className="flex flex-col items-center gap-1 rounded-full border border-hud/80 bg-canvas/80 px-3 py-1 backdrop-blur-sm">
        <div className="flex items-end gap-1.5">
          {TICKS.map((tick) => {
            const isMajor = tick % 6 === 0;
            return (
              <span
                key={tick}
                className={
                  isMajor
                    ? "block h-2.5 w-px bg-muted/80"
                    : "block h-1.5 w-px bg-hud"
                }
              />
            );
          })}
        </div>
        <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-hud/60">
          <div className="pf-tick-progress h-full w-full origin-left bg-accent-gold" />
        </div>
      </div>
    </div>
  );
}
