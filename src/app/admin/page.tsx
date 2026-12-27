import Link from "next/link";
import { triggerGithubSyncAction } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const instant = false;

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  const [
    lastSync,
    unreadCount,
    totalMessages,
    projectCount,
    repoCount,
    hackathonCount,
    writeupCount,
  ] = await Promise.all([
    db.syncLog.findFirst({ orderBy: { ranAt: "desc" } }),
    db.message.count({ where: { readAt: null } }),
    db.message.count(),
    db.project.count(),
    db.githubRepo.count(),
    db.hackathon.count(),
    db.writeup.count(),
  ]);

  return (
    <>
      <AdminNav username={admin.username} />
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-primary">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted">
              System sync status, unread messages, and quick management links.
            </p>
          </div>

          <form action={triggerGithubSyncAction}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-xl border border-hud bg-elevated px-4 py-2 font-mono text-xs font-medium text-primary transition-colors hover:border-accent-blue"
            >
              Sync GitHub Now
            </button>
          </form>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-hud bg-surface p-5">
            <p className="font-mono text-xs text-muted">Unread Messages</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-accent-gold tabular-nums">
              {unreadCount}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              {totalMessages} total in inbox
            </p>
          </div>

          <div className="rounded-xl border border-hud bg-surface p-5">
            <p className="font-mono text-xs text-muted">Last GitHub Sync</p>
            <p className="mt-2 font-mono text-sm font-medium text-primary">
              {lastSync
                ? `${lastSync.ok ? "OK" : "FAILED"} (${lastSync.ranAt.toISOString().slice(0, 16).replace("T", " ")} UTC)`
                : "Not synced yet"}
            </p>
            <p className="mt-1 truncate font-mono text-xs text-muted">
              {lastSync?.note ?? `${repoCount} cached repos`}
            </p>
          </div>

          <div className="rounded-xl border border-hud bg-surface p-5">
            <p className="font-mono text-xs text-muted">Projects</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-primary tabular-nums">
              {projectCount}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              {repoCount} repos in GitHub inbox
            </p>
          </div>

          <div className="rounded-xl border border-hud bg-surface p-5">
            <p className="font-mono text-xs text-muted">Story Entries</p>
            <p className="mt-2 font-heading text-3xl font-semibold text-primary tabular-nums">
              {hackathonCount + writeupCount}
            </p>
            <p className="mt-1 font-mono text-xs text-muted">
              {hackathonCount} hackathons, {writeupCount} write-ups
            </p>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="font-mono text-xs font-medium text-muted">
            Quick Links
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                href: "/admin/inbox",
                title: "Message Inbox",
                desc: "Read, mark replied, delete, or reply via email.",
              },
              {
                href: "/admin/repos",
                title: "GitHub Repo Inbox",
                desc: "Promote synced repos to projects or hide noise.",
              },
              {
                href: "/admin/projects",
                title: "Projects & Dossiers",
                desc: "Edit tiers, drag-to-reorder weight, Markdown, images, and traces.",
              },
              {
                href: "/admin/content",
                title: "Hackathons, Timeline, Skills & Write-ups",
                desc: "Manage Bounty Board, Arcs, Skills, and How I Think essays.",
              },
              {
                href: "/admin/settings",
                title: "Hero Settings & Resume PDF",
                desc: "Update hero copy, upload Resume PDF to Blob, and manage passkeys.",
              },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-xl border border-hud bg-surface p-4 transition-colors hover:border-accent-blue hover:bg-elevated"
              >
                <p className="font-medium text-primary">{card.title}</p>
                <p className="mt-1 text-xs text-muted">{card.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
