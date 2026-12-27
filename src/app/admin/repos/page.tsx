import Link from "next/link";
import {
  promoteRepoAction,
  toggleRepoHiddenAction,
  triggerGithubSyncAction,
} from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const instant = false;

export default async function AdminReposPage() {
  const admin = await requireAdmin();
  const [repos, projects] = await Promise.all([
    db.githubRepo.findMany({ orderBy: { pushedAt: "desc" } }),
    db.project.findMany({ select: { id: true, slug: true, title: true } }),
  ]);

  const projectById = new Map(projects.map((p) => [p.id, p]));

  return (
    <>
      <AdminNav username={admin.username} />
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold text-primary">
              GitHub Repo Inbox ({repos.length})
            </h1>
            <p className="mt-1 text-sm text-muted">
              Promote public repositories into portfolio project drafts or hide
              them from the Signal bento.
            </p>
          </div>

          <form action={triggerGithubSyncAction}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-xl border border-hud bg-elevated px-4 py-2 font-mono text-xs text-primary hover:border-accent-blue"
            >
              Fetch Latest Repos
            </button>
          </form>
        </div>

        {repos.length === 0 ? (
          <div className="mt-6 rounded-xl border border-hud bg-surface p-6 text-sm text-muted">
            No repositories synced yet. Click &ldquo;Fetch Latest Repos&rdquo; above
            (requires `GITHUB_TOKEN` in `.env`).
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-xl border border-hud bg-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-hud font-mono text-xs text-muted">
                  <th className="p-3.5 font-normal">Repository</th>
                  <th className="p-3.5 font-normal">Language</th>
                  <th className="p-3.5 font-normal">Last push</th>
                  <th className="p-3.5 font-normal">Status</th>
                  <th className="p-3.5 font-normal">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hud">
                {repos.map((repo) => {
                  const promoted = repo.promotedProjectId
                    ? projectById.get(repo.promotedProjectId)
                    : null;
                  return (
                    <tr key={repo.id}>
                      <td className="p-3.5">
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs font-medium text-primary underline decoration-accent-blue underline-offset-4"
                        >
                          {repo.name}
                        </a>
                        {repo.description ? (
                          <p className="mt-0.5 max-w-md truncate text-xs text-muted">
                            {repo.description}
                          </p>
                        ) : null}
                      </td>
                      <td className="p-3.5 font-mono text-xs text-muted">
                        {repo.language ?? "—"}
                      </td>
                      <td className="p-3.5 font-mono text-xs text-muted tabular-nums">
                        {repo.pushedAt.toISOString().slice(0, 10)}
                      </td>
                      <td className="p-3.5 font-mono text-xs">
                        {promoted ? (
                          <Link
                            href={`/admin/projects?edit=${encodeURIComponent(promoted.slug)}`}
                            className="text-accent-gold underline underline-offset-4"
                          >
                            Promoted ({promoted.slug})
                          </Link>
                        ) : repo.hidden ? (
                          <span className="text-muted">Hidden</span>
                        ) : (
                          <span className="text-accent-blue">Visible</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <form action={promoteRepoAction}>
                            <input type="hidden" name="repoId" value={repo.id} />
                            <button
                              type="submit"
                              className="min-h-8 rounded-lg bg-accent-gold px-3 py-1 font-mono text-xs font-medium text-accent-gold-fg"
                            >
                              {promoted ? "Edit Project" : "Promote"}
                            </button>
                          </form>

                          <form action={toggleRepoHiddenAction}>
                            <input type="hidden" name="repoId" value={repo.id} />
                            <input
                              type="hidden"
                              name="hidden"
                              value={repo.hidden ? "false" : "true"}
                            />
                            <button
                              type="submit"
                              className="min-h-8 rounded-lg border border-hud bg-elevated px-3 py-1 font-mono text-xs text-muted hover:text-primary"
                            >
                              {repo.hidden ? "Unhide" : "Hide"}
                            </button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
