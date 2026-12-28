"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { CommandPaletteProps } from "./CommandPalette";

const LazyLoadedPalette = dynamic(
  () => import("./CommandPalette").then((mod) => mod.CommandPalette),
  { ssr: false },
);

/**
 * Defers downloading and hydrating `cmdk` + `@radix-ui/react-dialog` until the visitor
 * first presses Ctrl/Cmd+K or clicks the ⌘K button, keeping initial mobile JS minimal.
 */
export function CommandPaletteLazy(props: Omit<CommandPaletteProps, "defaultOpen">) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (isAdmin || activated) return undefined;

    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("pf:palette-opened"));
        setActivated(true);
      }
    }

    function onOpenCustom() {
      window.dispatchEvent(new CustomEvent("pf:palette-opened"));
      setActivated(true);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pf:open-palette", onOpenCustom);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pf:open-palette", onOpenCustom);
    };
  }, [activated, isAdmin]);

  if (isAdmin || !activated) {
    return null;
  }

  return <LazyLoadedPalette {...props} defaultOpen />;
}
