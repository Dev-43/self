"use client";

import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { usePreferences } from "@/components/shell/PreferencesProvider";
import type { SeedProjectStatus, SeedProjectTier } from "@/data/seed";
import { resolveResumeHref } from "@/lib/resume";
import { PUBLIC_SECTIONS } from "@/lib/sections";

export interface PaletteProjectItem {
  slug: string;
  title: string;
  tier: SeedProjectTier;
  status: SeedProjectStatus;
}

export interface CommandPaletteProps {
  projects: readonly PaletteProjectItem[];
  email: string;
  resumeUrl: string;
  defaultOpen?: boolean;
}

export function buildSectionPaletteTargets(isHome: boolean) {
  return [
    ...PUBLIC_SECTIONS.map((s) => ({
      id: `section-${s.id}`,
      label: s.plainLabel,
      themedLabel: s.themedLabel,
      href: isHome ? `#${s.id}` : `/#${s.id}`,
    })),
    {
      id: "route-uses",
      label: "Uses & Setup",
      themedLabel: "Loadout",
      href: "/uses",
    },
  ];
}

export function CommandPalette({
  projects,
  email,
  resumeUrl,
  defaultOpen = false,
}: CommandPaletteProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, isRecruiterView, toggleTheme, toggleView } = usePreferences();
  const [open, setOpen] = useState(defaultOpen);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const isHome = pathname === "/";

  useEffect(() => {
    if (isAdmin) return;

    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            window.dispatchEvent(new CustomEvent("pf:palette-opened"));
          }
          return next;
        });
      }
    }

    function onOpenCustom() {
      setOpen(true);
      window.dispatchEvent(new CustomEvent("pf:palette-opened"));
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pf:open-palette", onOpenCustom);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pf:open-palette", onOpenCustom);
    };
  }, [isAdmin]);

  if (isAdmin) {
    return null;
  }

  const sectionTargets = buildSectionPaletteTargets(isHome);
  const resume = resolveResumeHref(resumeUrl);

  function runAndClose(action: () => void) {
    action();
    setOpen(false);
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedNotice(true);
      window.dispatchEvent(new CustomEvent("pf:email-copied"));
      window.setTimeout(() => {
        setCopiedNotice(false);
        setOpen(false);
      }, 650);
    } catch {
      window.open(`mailto:${email}`, "_self");
      setOpen(false);
    }
  }

  function handleOpenResume() {
    window.dispatchEvent(new CustomEvent("pf:resume-click"));
    if (resume.isExternal) {
      window.open(resume.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(resume.href);
    }
    setOpen(false);
  }

  function handleNavigate(href: string) {
    if (href.startsWith("#")) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        window.history.replaceState(null, "", href);
      } else {
        router.push(`/${href}`);
      }
    } else {
      router.push(href);
    }
    setOpen(false);
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      loop
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
      contentClassName="pf-cmdk-dialog fixed left-1/2 top-[16vh] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl border border-hud bg-surface text-primary shadow-2xl shadow-black/45"
    >
      <div className="flex items-center border-b border-hud px-4 focus-within:border-accent-blue">
        <span
          aria-hidden="true"
          className="mr-2.5 font-mono text-xs text-accent-blue"
        >
          &gt;
        </span>
        <Command.Input
          placeholder="Jump to section, project, or action..."
          className="min-h-12 w-full bg-transparent text-sm text-primary placeholder:text-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close command palette"
          className="ml-2 min-h-10 min-w-10 rounded-lg border border-hud bg-elevated px-2.5 py-1 font-mono text-[11px] text-muted hover:text-primary"
        >
          Esc
        </button>
      </div>

      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-center font-mono text-xs text-muted">
          No matching commands or projects.
        </Command.Empty>

        <Command.Group heading="Quick Actions" className="pf-cmdk-group">
          <Command.Item
            value={`copy email ${email}`}
            onSelect={() => {
              void handleCopyEmail();
            }}
            className="pf-cmdk-item"
          >
            <span>
              {copiedNotice ? "Copied to clipboard!" : `Copy email (${email})`}
            </span>
            <span className="font-mono text-[11px] text-muted">Copy</span>
          </Command.Item>

          <Command.Item
            value="open resume pdf cv"
            onSelect={handleOpenResume}
            className="pf-cmdk-item"
          >
            <span>
              {resume.isPlaceholder
                ? "Resume (jump to Contact)"
                : "Open Resume PDF"}
            </span>
            <span className="font-mono text-[11px] text-muted">PDF</span>
          </Command.Item>

          <Command.Item
            value="toggle theme dark light mode"
            onSelect={() => runAndClose(toggleTheme)}
            className="pf-cmdk-item"
          >
            <span>
              Switch to {theme === "dark" ? "Light" : "Dark"} theme
            </span>
            <span className="font-mono text-[11px] text-muted">Theme</span>
          </Command.Item>

          <Command.Item
            value="toggle recruiter view lore mode skip"
            onSelect={() => runAndClose(toggleView)}
            className="pf-cmdk-item"
          >
            <span>
              Switch to {isRecruiterView ? "Lore HUD" : "Recruiter"} view
            </span>
            <span className="font-mono text-[11px] text-muted">View</span>
          </Command.Item>
        </Command.Group>

        <Command.Group heading="Sections" className="pf-cmdk-group">
          {sectionTargets.map((sec) => (
            <Command.Item
              key={sec.id}
              value={`section ${sec.label} ${sec.themedLabel}`}
              onSelect={() => handleNavigate(sec.href)}
              className="pf-cmdk-item"
            >
              <span>{sec.label}</span>
              <span
                data-lore-only
                className="font-mono text-[11px] text-muted"
              >
                {sec.themedLabel}
              </span>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading="Projects" className="pf-cmdk-group">
          {projects.map((proj) => (
            <Command.Item
              key={proj.slug}
              value={`project ${proj.title} ${proj.slug} ${proj.tier}`}
              onSelect={() => {
                window.dispatchEvent(
                  new CustomEvent("pf:project-click", {
                    detail: { slug: proj.slug },
                  }),
                );
                handleNavigate(`/projects/${proj.slug}`);
              }}
              className="pf-cmdk-item"
            >
              <span className="truncate">{proj.title}</span>
              <span className="ml-2 shrink-0 font-mono text-[11px] text-muted">
                {proj.tier === "flagship" ? "Flagship" : proj.status}
              </span>
            </Command.Item>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
