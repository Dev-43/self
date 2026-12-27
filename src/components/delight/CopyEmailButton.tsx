"use client";

import { useEffect, useRef, useState } from "react";

interface CopyEmailButtonProps {
  email: string;
  label?: string;
  className?: string;
}

export function CopyEmailButton({
  email,
  label = "Copy email",
  className,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.dispatchEvent(new CustomEvent("pf:email-copied"));
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      window.open(`mailto:${email}`, "_self");
    }
  }

  return (
    <button
      type="button"
      onClick={() => {
        void handleCopy();
      }}
      aria-label={copied ? `Copied ${email}` : `Copy email address ${email}`}
      className={
        className ??
        "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-hud bg-elevated px-3.5 py-2 font-mono text-xs font-medium text-primary transition-transform hover:border-accent-gold active:scale-[0.96]"
      }
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`h-3.5 w-3.5 shrink-0 ${
          copied ? "text-accent-gold" : "text-muted"
        }`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        {copied ? (
          <path
            d="m3.2 8.3 3 3 6.6-6.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" />
            <path
              d="M3 10.5V4a1 1 0 0 1 1-1h6.5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
