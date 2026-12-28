"use client";

import { useEffect, useState } from "react";

const istFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function formatIstTime(date: Date): string {
  return `${istFormatter.format(date)} IST`;
}

export function IstClock() {
  const [label, setLabel] = useState<string>("--:--:-- IST");

  useEffect(() => {
    const tick = () => setLabel(formatIstTime(new Date()));
    const immediate = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <span className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-hud bg-surface/80 px-2.5 py-1 font-mono text-xs text-muted tabular-nums">
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0 text-accent-blue"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="8" cy="8" r="6" />
        <path d="M8 4.5V8l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="inline-block min-w-[12ch]">{label}</span>
    </span>
  );
}
