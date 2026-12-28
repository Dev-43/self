"use client";

import Link from "next/link";
import { PUBLIC_SECTIONS } from "@/lib/sections";

interface ScrollSpyRailProps {
  activeSection: string;
}

export function ScrollSpyRail({ activeSection }: ScrollSpyRailProps) {
  return (
    <aside
      aria-label="Page sections"
      className="fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 xl:block"
    >
      <ul className="flex flex-col gap-1">
        {PUBLIC_SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <li key={section.id}>
              <Link
                href={`#${section.id}`}
                aria-current={isActive ? "true" : undefined}
                className="group flex min-h-10 items-center gap-3 py-1"
              >
                <span
                  aria-hidden="true"
                  className={`block h-px w-10 origin-left transition-transform duration-200 ${
                    isActive
                      ? "scale-x-100 bg-accent-gold"
                      : "scale-x-50 bg-muted group-hover:scale-x-75 group-hover:bg-primary"
                  }`}
                />
                <span
                  className={`font-mono text-xs transition-colors ${
                    isActive
                      ? "font-medium text-primary"
                      : "text-muted group-hover:text-primary"
                  }`}
                >
                  {section.plainLabel}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
