"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { AchievementToasts } from "@/components/delight/AchievementToasts";
import { CursorSpotlight } from "@/components/delight/CursorSpotlight";
import { FloatingNav } from "./FloatingNav";
import { PortfolioAnalytics } from "./PortfolioAnalytics";
import { ScrollSpyRail } from "./ScrollSpyRail";
import { SocialDock } from "./SocialDock";
import { TickRuler } from "./TickRuler";
import { useActiveSection } from "./useActiveSection";

function PublicTopChrome() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const isHome = pathname === "/";
  const activeSection = useActiveSection(!isAdmin && isHome);

  if (isAdmin) {
    return null;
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
      <CursorSpotlight />
      <FloatingNav activeSection={activeSection} />
      {isHome ? <ScrollSpyRail activeSection={activeSection} /> : null}
    </>
  );
}

function PublicBottomChrome() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <>
      <AchievementToasts />
      <SocialDock />
      <PortfolioAnalytics />
    </>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PublicTopChrome />
      </Suspense>
      <div className="flex-1">{children}</div>
      <Suspense fallback={null}>
        <PublicBottomChrome />
      </Suspense>
    </>
  );
}
