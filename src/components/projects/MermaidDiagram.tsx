"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePreferences } from "@/components/shell/PreferencesProvider";

function sanitizeSvgElement(svgMarkup: string): SVGElement | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, "image/svg+xml");
  const root = doc.documentElement;

  if (!root || root.nodeName.toLowerCase() !== "svg") {
    return null;
  }

  for (const script of root.querySelectorAll("script")) {
    script.remove();
  }

  for (const el of [root, ...root.querySelectorAll("*")]) {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || val.startsWith("javascript:")) {
        el.removeAttribute(attr.name);
      }
    }
  }

  root.classList.add("max-w-full", "h-auto", "mx-auto");
  return root as unknown as SVGElement;
}

export function MermaidDiagram({ chart }: { chart: string }) {
  const { theme } = usePreferences();
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const hostRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const host = hostRef.current;
    if (!host) return;

    async function renderChart() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: theme === "light" ? "neutral" : "dark",
          fontFamily: "JetBrains Mono, monospace",
        });

        const renderId = `pf-mermaid-${rawId}-${theme}`;
        const { svg } = await mermaid.render(renderId, chart.trim());
        if (cancelled || !hostRef.current) return;

        const cleanSvg = sanitizeSvgElement(svg);
        if (cleanSvg) {
          hostRef.current.replaceChildren(cleanSvg);
          setRendered(true);
        }
      } catch {
        if (!cancelled) {
          setRendered(false);
        }
      }
    }

    void renderChart();
    return () => {
      cancelled = true;
    };
  }, [chart, rawId, theme]);

  return (
    <div className="overflow-x-auto rounded-xl border border-hud bg-elevated/55 p-4">
      <div ref={hostRef} className={rendered ? "block" : "hidden"} />
      {!rendered ? (
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-muted">
          <code>{chart.trim()}</code>
        </pre>
      ) : null}
    </div>
  );
}
