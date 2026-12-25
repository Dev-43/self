import { AdminNav } from "@/components/admin/AdminNav";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import type { SeedProject } from "@/data/seed";
import { requireAdmin } from "@/lib/auth/guard";
import { db } from "@/lib/db";

interface AdminProjectsPageProps {
  searchParams: Promise<{ edit?: string }>;
}

export default async function AdminProjectsPage({
  searchParams,
}: AdminProjectsPageProps) {
  const admin = await requireAdmin();
  const { edit } = await searchParams;

  const rows = await db.project.findMany({
    orderBy: [{ sortWeight: "desc" }, { title: "asc" }],
  });

  const projects: SeedProject[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    tier: row.tier,
    status: row.status,
    startDate: row.startDate,
    endDate: row.endDate,
    tags: row.tags,
    summary: row.summary,
    problem: row.problem,
    approach: row.approach,
    result: row.result,
    stack: row.stack,
    sourceUrl: row.sourceUrl,
    liveUrl: row.liveUrl,
    demoUrl: row.demoUrl,
    metric: row.metric,
    versions:
      row.versions &&
      typeof row.versions === "object" &&
      !Array.isArray(row.versions)
        ? (row.versions as Record<string, string>)
        : null,
    trace: row.trace ?? null,
    dossierMd: row.dossierMd,
    images: row.images,
    githubRepo: row.githubRepo,
    sortWeight: row.sortWeight,
    published: row.published,
  }));

  const editingProject = edit
    ? projects.find((p) => p.slug === edit) ?? null
    : null;

  return (
    <>
      <AdminNav username={admin.username} />
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ProjectsManager
          key={editingProject?.id ?? "create"}
          projects={projects}
          editingProject={editingProject}
        />
      </main>
    </>
  );
}
