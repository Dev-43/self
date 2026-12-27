import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/content";
import { getSiteOrigin } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const projects = await getPublishedProjects();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: origin,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${origin}/uses`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${origin}/projects/${project.slug}`,
    changeFrequency: "monthly",
    priority: project.tier === "flagship" ? 0.9 : 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
