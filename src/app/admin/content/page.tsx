import {
  deleteHackathonAction,
  deleteSkillAction,
  deleteTimelineAction,
  deleteWriteupAction,
  saveHackathonAction,
  saveSkillAction,
  saveTimelineAction,
  saveWriteupAction,
} from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";

export const instant = false;

export default async function AdminContentPage() {
  const admin = await requireAdmin();

  const [hackathons, timeline, skills, writeups, projects] = await Promise.all([
    db.hackathon.findMany({ orderBy: { event: "asc" } }),
    db.timelineItem.findMany({ orderBy: { date: "desc" } }),
    db.skill.findMany({ orderBy: [{ group: "asc" }, { name: "asc" }] }),
    db.writeup.findMany({ orderBy: { order: "asc" } }),
    db.project.findMany({
      select: { id: true, title: true },
      orderBy: { sortWeight: "desc" },
    }),
  ]);

  return (
    <>
      <AdminNav username={admin.username} />
      <main
        id="main-content"
        className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6"
      >
        {/* 1. Hackathons CRUD */}
        <section className="rounded-2xl border border-hud bg-surface p-6">
          <h1 className="font-heading text-2xl font-semibold text-primary">
            Hackathons ({hackathons.length})
          </h1>
          <form
            action={saveHackathonAction}
            className="mt-4 grid gap-3 rounded-xl border border-hud bg-canvas/60 p-4 sm:grid-cols-3"
          >
            <input
              name="event"
              required
              placeholder="Event name"
              aria-label="Hackathon event name"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary"
            />
            <input
              name="organiser"
              required
              placeholder="Organiser"
              aria-label="Organiser"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary"
            />
            <input
              name="date"
              required
              placeholder="Date (e.g. 2026)"
              aria-label="Date"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            />
            <input
              name="result"
              required
              placeholder="Result (e.g. National Finalist)"
              aria-label="Result"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary"
            />
            <select
              name="projectId"
              aria-label="Linked project"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            >
              <option value="">No linked project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <input
              name="crewCsv"
              placeholder="Crew (comma-separated)"
              aria-label="Crew"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-xs text-primary"
            />
            <input
              name="proofUrl"
              placeholder="Proof URL (https://...)"
              aria-label="Proof URL"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary sm:col-span-2"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-primary">
                <input
                  type="checkbox"
                  name="published"
                  defaultChecked
                  className="h-4 w-4"
                />
                <span>Published</span>
              </label>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-accent-gold px-4 font-mono text-xs font-medium text-accent-gold-fg"
              >
                Add Hackathon
              </button>
            </div>
          </form>

          <ul className="mt-4 space-y-2">
            {hackathons.map((h) => (
              <li
                key={h.id}
                className="rounded-xl border border-hud bg-elevated/50 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <form
                    action={saveHackathonAction}
                    className="flex flex-1 flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="id" value={h.id} />
                    <input
                      name="event"
                      defaultValue={h.event}
                      aria-label="Event"
                      className="min-h-9 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                    />
                    <input
                      name="organiser"
                      defaultValue={h.organiser}
                      aria-label="Organiser"
                      className="min-h-9 w-32 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                    />
                    <input
                      name="date"
                      defaultValue={h.date}
                      aria-label="Date"
                      className="min-h-9 w-24 rounded border border-hud bg-canvas px-2.5 font-mono text-xs text-primary"
                    />
                    <input
                      name="result"
                      defaultValue={h.result}
                      aria-label="Result"
                      className="min-h-9 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                    />
                    <input
                      type="hidden"
                      name="projectId"
                      value={h.projectId ?? ""}
                    />
                    <input
                      type="hidden"
                      name="crewCsv"
                      value={h.crew.join(", ")}
                    />
                    <input
                      name="proofUrl"
                      defaultValue={h.proofUrl ?? ""}
                      placeholder="Proof URL"
                      aria-label="Proof URL"
                      className="min-h-9 w-44 rounded border border-hud bg-canvas px-2.5 font-mono text-xs text-primary"
                    />
                    <label className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={h.published}
                      />
                      <span>Pub</span>
                    </label>
                    <button
                      type="submit"
                      className="min-h-9 rounded border border-hud bg-surface px-3 font-mono text-xs text-primary hover:border-accent-blue"
                    >
                      Save
                    </button>
                  </form>

                  <form action={deleteHackathonAction}>
                    <input type="hidden" name="id" value={h.id} />
                    <button
                      type="submit"
                      className="min-h-9 rounded border border-status-error/40 px-2.5 font-mono text-xs text-status-error"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Timeline CRUD */}
        <section className="rounded-2xl border border-hud bg-surface p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">
            Timeline &amp; Leadership ({timeline.length})
          </h2>
          <form
            action={saveTimelineAction}
            className="mt-4 grid gap-3 rounded-xl border border-hud bg-canvas/60 p-4 sm:grid-cols-4"
          >
            <input
              name="date"
              required
              placeholder="Date (e.g. 2024 - 2028)"
              aria-label="Timeline date"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            />
            <input
              name="title"
              required
              placeholder="Title"
              aria-label="Timeline title"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary sm:col-span-2"
            />
            <select
              name="kind"
              aria-label="Timeline kind"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            >
              <option value="milestone">milestone</option>
              <option value="leadership">leadership</option>
              <option value="education">education</option>
            </select>
            <input
              name="body"
              placeholder="Optional description"
              aria-label="Timeline description"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary sm:col-span-3"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 text-xs text-primary">
                <input type="checkbox" name="published" defaultChecked />
                <span>Published</span>
              </label>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-accent-gold px-4 font-mono text-xs font-medium text-accent-gold-fg"
              >
                Add Item
              </button>
            </div>
          </form>

          <ul className="mt-4 space-y-2">
            {timeline.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hud bg-elevated/50 p-3.5"
              >
                <form
                  action={saveTimelineAction}
                  className="flex flex-1 flex-wrap items-center gap-2"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <input
                    name="date"
                    defaultValue={item.date}
                    aria-label="Date"
                    className="min-h-9 w-36 rounded border border-hud bg-canvas px-2.5 font-mono text-xs text-primary"
                  />
                  <input
                    name="title"
                    defaultValue={item.title}
                    aria-label="Title"
                    className="min-h-9 min-w-[14rem] flex-1 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                  />
                  <select
                    name="kind"
                    defaultValue={item.kind}
                    aria-label="Kind"
                    className="min-h-9 rounded border border-hud bg-canvas px-2 font-mono text-xs text-primary"
                  >
                    <option value="education">education</option>
                    <option value="leadership">leadership</option>
                    <option value="milestone">milestone</option>
                  </select>
                  <input
                    name="body"
                    defaultValue={item.body ?? ""}
                    placeholder="Details"
                    aria-label="Details"
                    className="min-h-9 w-48 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                  />
                  <label className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={item.published}
                    />
                    <span>Pub</span>
                  </label>
                  <button
                    type="submit"
                    className="min-h-9 rounded border border-hud bg-surface px-3 font-mono text-xs text-primary"
                  >
                    Save
                  </button>
                </form>

                <form action={deleteTimelineAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    className="min-h-9 rounded border border-status-error/40 px-2.5 font-mono text-xs text-status-error"
                  >
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. Skills CRUD */}
        <section className="rounded-2xl border border-hud bg-surface p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">
            Skills ({skills.length})
          </h2>
          <form
            action={saveSkillAction}
            className="mt-4 grid gap-3 rounded-xl border border-hud bg-canvas/60 p-4 sm:grid-cols-4"
          >
            <input
              name="name"
              required
              placeholder="Skill name"
              aria-label="Skill name"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary"
            />
            <select
              name="group"
              aria-label="Skill group"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            >
              <option value="Languages">Languages</option>
              <option value="AI">AI</option>
              <option value="Backend">Backend</option>
              <option value="Frontend">Frontend</option>
              <option value="Security">Security</option>
            </select>
            <input
              name="projectIdsCsv"
              placeholder="Project IDs (e.g. proj-nexus)"
              aria-label="Proving project IDs"
              className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
            />
            <button
              type="submit"
              className="min-h-10 rounded-lg bg-accent-gold px-4 font-mono text-xs font-medium text-accent-gold-fg"
            >
              Upsert Skill
            </button>
          </form>

          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {skills.map((skill) => (
              <li
                key={skill.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-hud bg-elevated/50 px-3.5 py-2"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-accent-gold">
                    {skill.group}
                  </span>
                  <p className="truncate text-sm font-medium text-primary">
                    {skill.name}
                  </p>
                </div>
                <form action={deleteSkillAction}>
                  <input type="hidden" name="id" value={skill.id} />
                  <button
                    type="submit"
                    className="min-h-8 rounded border border-status-error/40 px-2.5 font-mono text-xs text-status-error"
                  >
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Write-ups CRUD */}
        <section className="rounded-2xl border border-hud bg-surface p-6">
          <h2 className="font-heading text-2xl font-semibold text-primary">
            How I Think Write-ups ({writeups.length})
          </h2>
          <form
            action={saveWriteupAction}
            className="mt-4 space-y-3 rounded-xl border border-hud bg-canvas/60 p-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                name="title"
                required
                placeholder="Write-up title"
                aria-label="Write-up title"
                className="min-h-10 rounded-lg border border-hud bg-surface px-3 text-sm text-primary"
              />
              <input
                name="slug"
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="url-slug"
                aria-label="Write-up slug"
                className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
              />
              <input
                name="order"
                type="number"
                defaultValue={writeups.length + 1}
                aria-label="Display order"
                className="min-h-10 rounded-lg border border-hud bg-surface px-3 font-mono text-xs text-primary"
              />
            </div>
            <textarea
              name="bodyMd"
              required
              rows={4}
              placeholder="Write Markdown essay (raw HTML disabled)..."
              aria-label="Write-up Markdown body"
              className="w-full rounded-lg border border-hud bg-surface p-3 font-mono text-xs text-primary"
            />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-primary">
                <input type="checkbox" name="published" />
                <span>Published</span>
              </label>
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-accent-gold px-4 font-mono text-xs font-medium text-accent-gold-fg"
              >
                Add Write-up
              </button>
            </div>
          </form>

          <ul className="mt-4 space-y-3">
            {writeups.map((w) => (
              <li
                key={w.id}
                className="rounded-xl border border-hud bg-elevated/50 p-4"
              >
                <form action={saveWriteupAction} className="space-y-2.5">
                  <input type="hidden" name="id" value={w.id} />
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      name="title"
                      defaultValue={w.title}
                      aria-label="Title"
                      className="min-h-9 rounded border border-hud bg-canvas px-2.5 text-xs text-primary"
                    />
                    <input
                      name="slug"
                      defaultValue={w.slug}
                      aria-label="Slug"
                      className="min-h-9 rounded border border-hud bg-canvas px-2.5 font-mono text-xs text-primary"
                    />
                    <input
                      name="order"
                      type="number"
                      defaultValue={w.order}
                      aria-label="Order"
                      className="min-h-9 rounded border border-hud bg-canvas px-2.5 font-mono text-xs text-primary"
                    />
                  </div>
                  <textarea
                    name="bodyMd"
                    rows={3}
                    defaultValue={w.bodyMd}
                    aria-label="Markdown body"
                    className="w-full rounded border border-hud bg-canvas p-2.5 font-mono text-xs text-primary"
                  />
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                      <input
                        type="checkbox"
                        name="published"
                        defaultChecked={w.published}
                      />
                      <span>Published</span>
                    </label>
                    <button
                      type="submit"
                      className="min-h-9 rounded border border-hud bg-surface px-3 font-mono text-xs text-primary"
                    >
                      Update Write-up
                    </button>
                  </div>
                </form>

                <form action={deleteWriteupAction} className="mt-2 text-right">
                  <input type="hidden" name="id" value={w.id} />
                  <button
                    type="submit"
                    className="min-h-8 rounded border border-status-error/40 px-2.5 font-mono text-xs text-status-error"
                  >
                    Delete
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
