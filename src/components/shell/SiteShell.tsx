"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FloatingNav } from "./FloatingNav";
import { ScrollSpyRail } from "./ScrollSpyRail";
import { SocialDock } from "./SocialDock";
import { TickRuler } from "./TickRuler";
import { useActiveSection } from "./useActiveSection";

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const isHome = pathname === "/";
  const activeSection = useActiveSection(!isAdmin && isHome);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent-gold focus:px-4 focus:py-2.5 focus:font-mono focus:text-xs focus:font-medium focus:text-accent-gold-fg"
      >
        Skip to main content
      </a>
      <TickRuler />
      <FloatingNav activeSection={activeSection} />
      {isHome ? <ScrollSpyRail activeSection={activeSection} /> : null}
      <div className="flex-1">{children}</div>
      <SocialDock />
    </>
  );
}
