import { getPublishedProjects, getSiteSettings } from "@/lib/content";
import { CommandPalette, type PaletteProjectItem } from "./CommandPalette";

export async function CommandPaletteHost() {
  const [projects, settings] = await Promise.all([
    getPublishedProjects(),
    getSiteSettings(),
  ]);

  const items: PaletteProjectItem[] = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    tier: project.tier,
    status: project.status,
  }));

  return (
    <CommandPalette
      projects={items}
      email={settings.socials.email}
      resumeUrl={settings.resumeUrl}
    />
  );
}
