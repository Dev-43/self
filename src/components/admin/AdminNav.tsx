"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/repos", label: "Repo Inbox" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/inbox", label: "Inbox" },
] as const;

export function AdminNav({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await fetch("/admin/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="border-b border-hud bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-2 rounded-lg border border-hud bg-elevated px-2.5 py-1 font-mono text-xs font-medium text-primary">
            Admin ({username})
          </span>
          <nav aria-label="Admin sections" className="flex flex-wrap gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-elevated text-primary"
                      : "text-muted hover:bg-elevated/60 hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center rounded-lg border border-hud px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:text-primary"
          >
            Public site
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-9 items-center rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-primary transition-colors hover:border-status-error"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
