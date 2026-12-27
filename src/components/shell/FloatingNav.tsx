"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PUBLIC_SECTIONS } from "@/lib/sections";
import { usePreferences } from "./PreferencesProvider";

interface FloatingNavProps {
  activeSection: string;
}

export function FloatingNav({ activeSection }: FloatingNavProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { theme, isRecruiterView, toggleTheme, toggleView } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [menuOpen]);

  const topSections = PUBLIC_SECTIONS.filter((s) => s.inTopNav);
  const sectionHref = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-8 z-40 flex justify-center px-3">
      <div className="pointer-events-auto relative">
        <nav
          aria-label="Primary"
          className="flex items-center gap-1 rounded-2xl border border-hud bg-surface/90 p-1.5 shadow-lg shadow-black/20 backdrop-blur-md"
        >
          <Link
            href={isHome ? "#hero" : "/"}
            aria-label="Devesh Dolas — Home"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-hud bg-elevated font-mono text-xs font-medium text-primary transition-colors hover:border-accent-gold"
          >
            DD
          </Link>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {topSections.map((section) => {
              const isActive = isHome && activeSection === section.id;
              return (
                <li key={section.id}>
                  <Link
                    href={sectionHref(section.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`inline-flex min-h-10 items-center rounded-[10px] px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-elevated text-primary"
                        : "text-muted hover:bg-elevated/60 hover:text-primary"
                    }`}
                  >
                    {section.plainLabel}
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            ref={triggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-sections-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-[10px] px-3 text-sm font-medium text-muted transition-colors hover:bg-elevated hover:text-primary lg:hidden"
          >
            <span>Sections</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                menuOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-hud" />

          <button
            type="button"
            aria-label="Open command palette (Ctrl+K)"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("pf:open-palette"))
            }
            className="inline-flex min-h-10 items-center rounded-[10px] border border-hud bg-elevated/60 px-2.5 font-mono text-xs text-muted transition-colors hover:border-accent-blue hover:text-primary active:scale-[0.96]"
          >
            ⌘K
          </button>

          <button
            type="button"
            aria-pressed={isRecruiterView}
            onClick={toggleView}
            className="pf-recruiter-btn inline-flex min-h-10 items-center rounded-[10px] border px-3 font-mono text-xs font-medium transition-colors active:scale-[0.96]"
          >
            Recruiter
          </button>

          <button
            type="button"
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-elevated hover:text-primary active:scale-[0.96]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pf-icon-sun h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="10" cy="10" r="3.5" />
              <path
                d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"
                strokeLinecap="round"
              />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pf-icon-moon h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path
                d="M15.5 12.8A6.5 6.5 0 0 1 7.2 4.5a6.5 6.5 0 1 0 8.3 8.3Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </nav>

        {menuOpen ? (
          <div
            id="mobile-sections-menu"
            ref={menuRef}
            className="absolute left-0 right-0 mt-2 rounded-2xl border border-hud bg-surface p-2 shadow-xl shadow-black/30 lg:hidden"
          >
            <ul className="grid grid-cols-2 gap-1">
              {PUBLIC_SECTIONS.map((section) => {
                const isActive = isHome && activeSection === section.id;
                return (
                  <li key={section.id}>
                    <Link
                      href={sectionHref(section.id)}
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-10 items-center rounded-[10px] px-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-elevated text-primary"
                          : "text-muted hover:bg-elevated/60 hover:text-primary"
                      }`}
                    >
                      {section.plainLabel}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </header>
  );
}
