"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteProjectAction,
  reorderProjectsAction,
  saveProjectAction,
} from "@/app/admin/actions";
import { MermaidDiagram } from "@/components/projects/MermaidDiagram";
import type { SeedProject } from "@/data/seed";

interface ProjectsManagerProps {
  projects: SeedProject[];
  editingProject: SeedProject | null;
}

/**
 * Pure React JSX Markdown preview (zero innerHTML / dangerouslySetInnerHTML).
 */
function SafeClientMarkdownPreview({ markdown }: { markdown: string }) {
  if (!markdown.trim()) {
    return (
      <p className="font-mono text-xs text-muted">
        Nothing to preview yet — write Markdown in the editor tab.
      </p>
    );
  }

  const blocks = markdown.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-sm leading-relaxed text-primary/90">
      {blocks.map((block, idx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const firstNewline = block.indexOf("\n");
          const lang =
            firstNewline > 3 ? block.slice(3, firstNewline).trim() : "";
          const code =
            firstNewline > -1
              ? block.slice(firstNewline + 1, -3)
              : block.slice(3, -3);

          if (lang === "mermaid") {
            return <MermaidDiagram key={`m-${idx}`} chart={code} />;
          }

          return (
            <pre
              key={`c-${idx}`}
              className="overflow-x-auto rounded-xl border border-hud bg-elevated p-3.5 font-mono text-xs text-primary"
            >
              <code>{code}</code>
            </pre>
          );
        }

        return block
          .split(/\n{2,}/)
          .map((para) => para.trim())
          .filter(Boolean)
          .map((para, pIdx) => {
            if (para.startsWith("### ")) {
              return (
                <h4
                  key={`p-${idx}-${pIdx}`}
                  className="font-heading text-base font-semibold text-primary"
                >
                  {para.slice(4)}
                </h4>
              );
            }
            if (para.startsWith("## ")) {
              return (
                <h3
                  key={`p-${idx}-${pIdx}`}
                  className="font-heading text-lg font-semibold text-primary"
                >
                  {para.slice(3)}
                </h3>
              );
            }
            if (para.startsWith("- ")) {
              const lines = para
                .split("\n")
                .map((l) => l.replace(/^-\s*/, "").trim())
                .filter(Boolean);
              return (
                <ul
                  key={`p-${idx}-${pIdx}`}
                  className="list-disc space-y-1 pl-5"
                >
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              );
            }
            return <p key={`p-${idx}-${pIdx}`}>{para}</p>;
          });
      })}
    </div>
  );
}

export function ProjectsManager({
  projects,
  editingProject,
}: ProjectsManagerProps) {
  const router = useRouter();
  const [ordered, setOrdered] = useState<SeedProject[]>(projects);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [orderDirty, setOrderDirty] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [mdTab, setMdTab] = useState<"write" | "preview">("write");
  const [dossierMd, setDossierMd] = useState(editingProject?.dossierMd ?? "");
  const [imagesCsv, setImagesCsv] = useState(
    editingProject?.images.join(", ") ?? "",
  );
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  function moveItem(fromIdx: number, toIdx: number) {
    if (toIdx < 0 || toIdx >= ordered.length || fromIdx === toIdx) return;
    const copy = [...ordered];
    const [picked] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, picked);
    setOrdered(copy);
    setOrderDirty(true);
  }

  function handleSaveOrder() {
    startTransition(async () => {
      await reorderProjectsAction(ordered.map((p) => p.id));
      setOrderDirty(false);
      router.refresh();
    });
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadStatus("Uploading image to Vercel Blob...");
    const formData = new FormData();
    formData.set("kind", "image");
    formData.set("file", file);

    try {
      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        setUploadStatus(json.error ?? "Upload failed.");
        return;
      }
      setImagesCsv((prev) =>
        prev.trim() ? `${prev.trim()}, ${json.url}` : json.url!,
      );
      setUploadStatus("Image uploaded and appended.");
    } catch {
      setUploadStatus("Network error during upload.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Drag-to-reorder project list */}
      <section className="lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold text-primary">
            Order &amp; Roster ({ordered.length})
          </h2>
          <div className="flex items-center gap-2">
            {orderDirty ? (
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveOrder}
                className="min-h-9 rounded-lg bg-accent-gold px-3 py-1.5 font-mono text-xs font-medium text-accent-gold-fg"
              >
                {isPending ? "Saving..." : "Save Order"}
              </button>
            ) : null}
            <Link
              href="/admin/projects"
              className="inline-flex min-h-9 items-center rounded-lg border border-hud bg-elevated px-3 py-1.5 font-mono text-xs text-primary"
            >
              + New
            </Link>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted">
          Drag rows (or use Up/Down buttons) to adjust `sortWeight`.
        </p>

        <ul className="mt-4 space-y-2">
          {ordered.map((proj, idx) => (
            <li
              key={proj.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveItem(dragIndex, idx);
                  setDragIndex(null);
                }
              }}
              className="flex items-center justify-between gap-2 rounded-xl border border-hud bg-surface p-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span
                    className={
                      proj.published ? "text-accent-gold" : "text-muted"
                    }
                  >
                    {proj.published ? "PUB" : "DRAFT"}
                  </span>
                  <span className="text-accent-blue">{proj.tier}</span>
                  <span className="text-muted tabular-nums">
                    w:{proj.sortWeight}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm font-medium text-primary">
                  {proj.title}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Move ${proj.title} up`}
                  onClick={() => moveItem(idx, idx - 1)}
                  className="h-8 w-8 rounded border border-hud bg-elevated font-mono text-xs text-muted hover:text-primary"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${proj.title} down`}
                  onClick={() => moveItem(idx, idx + 1)}
                  className="h-8 w-8 rounded border border-hud bg-elevated font-mono text-xs text-muted hover:text-primary"
                >
                  ↓
                </button>
                <Link
                  href={`/admin/projects?edit=${encodeURIComponent(proj.slug)}`}
                  className="inline-flex h-8 items-center rounded border border-hud bg-elevated px-2.5 font-mono text-xs text-primary hover:border-accent-blue"
                >
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Right: Create / Edit Project form */}
      <section className="rounded-2xl border border-hud bg-surface p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hud pb-4">
          <h2 className="font-heading text-xl font-semibold text-primary">
            {editingProject
              ? `Edit: ${editingProject.title}`
              : "Create New Project"}
          </h2>

          {editingProject ? (
            <form action={deleteProjectAction}>
              <input type="hidden" name="id" value={editingProject.id} />
              <button
                type="submit"
                className="min-h-9 rounded-lg border border-status-error/50 px-3 py-1 font-mono text-xs text-status-error hover:bg-elevated"
              >
                Delete
              </button>
            </form>
          ) : null}
        </div>

        <form
          key={editingProject?.id ?? "new-project"}
          action={saveProjectAction}
          className="mt-5 space-y-4"
        >
          {editingProject ? (
            <input type="hidden" name="id" value={editingProject.id} />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-title"
                className="block font-mono text-xs text-muted"
              >
                Title
              </label>
              <input
                id="proj-title"
                name="title"
                required
                defaultValue={editingProject?.title ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 text-sm text-primary"
              />
            </div>

            <div>
              <label
                htmlFor="proj-slug"
                className="block font-mono text-xs text-muted"
              >
                Slug (URL)
              </label>
              <input
                id="proj-slug"
                name="slug"
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                defaultValue={editingProject?.slug ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-sm text-primary"
              />
            </div>

            <div>
              <label
                htmlFor="proj-tier"
                className="block font-mono text-xs text-muted"
              >
                Tier
              </label>
              <select
                id="proj-tier"
                name="tier"
                defaultValue={editingProject?.tier ?? "mission"}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              >
                <option value="flagship">flagship (The Initiative)</option>
                <option value="mission">mission</option>
                <option value="training">training</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="proj-status"
                className="block font-mono text-xs text-muted"
              >
                Status
              </label>
              <select
                id="proj-status"
                name="status"
                defaultValue={editingProject?.status ?? "Prototype"}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              >
                <option value="Live">Live</option>
                <option value="Shipped">Shipped</option>
                <option value="HackathonEntry">HackathonEntry</option>
                <option value="Prototype">Prototype</option>
                <option value="InProgress">InProgress</option>
                <option value="Learning">Learning</option>
                <option value="Paused">Paused</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="proj-start"
                className="block font-mono text-xs text-muted"
              >
                Start Date
              </label>
              <input
                id="proj-start"
                name="startDate"
                required
                defaultValue={editingProject?.startDate ?? "2026"}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>

            <div>
              <label
                htmlFor="proj-weight"
                className="block font-mono text-xs text-muted"
              >
                Sort Weight
              </label>
              <input
                id="proj-weight"
                name="sortWeight"
                type="number"
                defaultValue={editingProject?.sortWeight ?? 50}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="proj-summary"
              className="block font-mono text-xs text-muted"
            >
              One-line Summary
            </label>
            <textarea
              id="proj-summary"
              name="summary"
              required
              rows={2}
              defaultValue={editingProject?.summary ?? ""}
              className="mt-1 w-full rounded-xl border border-hud bg-canvas p-3 text-sm text-primary"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-tags"
                className="block font-mono text-xs text-muted"
              >
                Tags (comma-separated: agents, full-stack, security, hackathon)
              </label>
              <input
                id="proj-tags"
                name="tagsCsv"
                defaultValue={editingProject?.tags.join(", ") ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>

            <div>
              <label
                htmlFor="proj-stack"
                className="block font-mono text-xs text-muted"
              >
                Stack (comma-separated)
              </label>
              <input
                id="proj-stack"
                name="stackCsv"
                defaultValue={editingProject?.stack.join(", ") ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="proj-problem"
                className="block font-mono text-xs text-muted"
              >
                Threat / Problem
              </label>
              <textarea
                id="proj-problem"
                name="problem"
                rows={2}
                defaultValue={editingProject?.problem ?? ""}
                className="mt-1 w-full rounded-xl border border-hud bg-canvas p-2.5 text-xs text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="proj-approach"
                className="block font-mono text-xs text-muted"
              >
                Approach
              </label>
              <textarea
                id="proj-approach"
                name="approach"
                rows={2}
                defaultValue={editingProject?.approach ?? ""}
                className="mt-1 w-full rounded-xl border border-hud bg-canvas p-2.5 text-xs text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="proj-result"
                className="block font-mono text-xs text-muted"
              >
                Outcome / Result
              </label>
              <textarea
                id="proj-result"
                name="result"
                rows={2}
                defaultValue={editingProject?.result ?? ""}
                className="mt-1 w-full rounded-xl border border-hud bg-canvas p-2.5 text-xs text-primary"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-metric"
                className="block font-mono text-xs text-muted"
              >
                Key Metric Badge
              </label>
              <input
                id="proj-metric"
                name="metric"
                defaultValue={editingProject?.metric ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="proj-ghrepo"
                className="block font-mono text-xs text-muted"
              >
                GitHub Repo (Owner/Name)
              </label>
              <input
                id="proj-ghrepo"
                name="githubRepo"
                defaultValue={editingProject?.githubRepo ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="proj-source"
                className="block font-mono text-xs text-muted"
              >
                Source URL
              </label>
              <input
                id="proj-source"
                name="sourceUrl"
                defaultValue={editingProject?.sourceUrl ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="proj-live"
                className="block font-mono text-xs text-muted"
              >
                Live URL
              </label>
              <input
                id="proj-live"
                name="liveUrl"
                defaultValue={editingProject?.liveUrl ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
            <div>
              <label
                htmlFor="proj-demo"
                className="block font-mono text-xs text-muted"
              >
                Demo Video URL
              </label>
              <input
                id="proj-demo"
                name="demoUrl"
                defaultValue={editingProject?.demoUrl ?? ""}
                className="mt-1 min-h-10 w-full rounded-xl border border-hud bg-canvas px-3 py-2 font-mono text-xs text-primary"
              />
            </div>
          </div>

          {/* Image Upload & URLs */}
          <div className="rounded-xl border border-hud bg-canvas/65 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="proj-images"
                className="font-mono text-xs text-muted"
              >
                Images (comma-separated URLs or upload PNG/JPEG/WebP)
              </label>
              <label className="cursor-pointer rounded-lg border border-hud bg-elevated px-3 py-1 font-mono text-xs text-primary hover:border-accent-blue">
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              id="proj-images"
              name="imagesCsv"
              value={imagesCsv}
              onChange={(e) => setImagesCsv(e.target.value)}
              className="mt-2 min-h-10 w-full rounded-xl border border-hud bg-surface px-3 py-2 font-mono text-xs text-primary"
            />
            {uploadStatus ? (
              <p className="mt-1 font-mono text-xs text-accent-blue">
                {uploadStatus}
              </p>
            ) : null}
          </div>

          {/* Versions & Agent Trace JSON */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-versions"
                className="block font-mono text-xs text-muted"
              >
                Suit Upgrades JSON ({`{"Mk1":"...","Mk2":"..."}`})
              </label>
              <textarea
                id="proj-versions"
                name="versionsJson"
                rows={3}
                defaultValue={
                  editingProject?.versions
                    ? JSON.stringify(editingProject.versions, null, 2)
                    : ""
                }
                className="mt-1 w-full rounded-xl border border-hud bg-canvas p-2.5 font-mono text-xs text-primary"
              />
            </div>

            <div>
              <label
                htmlFor="proj-trace"
                className="block font-mono text-xs text-muted"
              >
                Agent Trace JSON (`[{`{"step":"plan","detail":"..."}`}]`)
              </label>
              <textarea
                id="proj-trace"
                name="traceJson"
                rows={3}
                defaultValue={
                  editingProject?.trace
                    ? JSON.stringify(editingProject.trace, null, 2)
                    : ""
                }
                className="mt-1 w-full rounded-xl border border-hud bg-canvas p-2.5 font-mono text-xs text-primary"
              />
            </div>
          </div>

          {/* Markdown Editor + Live Safe Preview */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="proj-dossier-md"
                className="font-mono text-xs text-muted"
              >
                Dossier Markdown (raw HTML disabled; supports ```mermaid)
              </label>
              <div className="flex gap-1 font-mono text-xs">
                <button
                  type="button"
                  aria-pressed={mdTab === "write"}
                  onClick={() => setMdTab("write")}
                  className={`rounded-md px-2.5 py-1 ${
                    mdTab === "write"
                      ? "bg-elevated text-primary"
                      : "text-muted"
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  aria-pressed={mdTab === "preview"}
                  onClick={() => setMdTab("preview")}
                  className={`rounded-md px-2.5 py-1 ${
                    mdTab === "preview"
                      ? "bg-elevated text-primary"
                      : "text-muted"
                  }`}
                >
                  Preview
                </button>
              </div>
            </div>

            <textarea
              id="proj-dossier-md"
              name="dossierMd"
              rows={7}
              value={dossierMd}
              onChange={(e) => setDossierMd(e.target.value)}
              className={`mt-1.5 w-full rounded-xl border border-hud bg-canvas p-3 font-mono text-xs text-primary ${
                mdTab === "preview" ? "hidden" : "block"
              }`}
            />

            {mdTab === "preview" ? (
              <div className="mt-1.5 min-h-[10rem] rounded-xl border border-hud bg-canvas p-4">
                <SafeClientMarkdownPreview markdown={dossierMd} />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hud pt-4">
            <label className="inline-flex items-center gap-2 text-sm text-primary">
              <input
                type="checkbox"
                name="published"
                defaultChecked={editingProject?.published ?? false}
                className="h-4 w-4 accent-accent-gold"
              />
              <span>Published on public portfolio</span>
            </label>

            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-xl bg-accent-gold px-6 py-2.5 text-sm font-medium text-accent-gold-fg"
            >
              Save Project
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
