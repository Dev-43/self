import { AdminNav } from "@/components/admin/AdminNav";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { requireAdmin } from "@/lib/auth/guard";
import { mapProject } from "@/lib/content";
import { db } from "@/lib/db";

export const instant = false;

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

  const projects = rows.map(mapProject);
  const editingProject = edit
    ? projects.find((p) => p.slug === edit) ?? null
    : null;
  const managerKey = `${editingProject?.id ?? "create"}:${projects
    .map((p) => `${p.id}:${p.sortWeight}`)
    .join(",")}`;

  return (
    <>
      <AdminNav username={admin.username} />
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ProjectsManager
          key={managerKey}
          projects={projects}
          editingProject={editingProject}
        />
      </main>
    </>
  );
}
