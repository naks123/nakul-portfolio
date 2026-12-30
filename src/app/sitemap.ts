import type { MetadataRoute } from "next";
import { navigation } from "@/content/navigation";
import { projects } from "@/content/projects";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = navigation.map(({ href }) => ({
    url: `${siteUrl}${href === "/" ? "" : href}`,
  }));

  const projectPages = projects.map((project) => ({
    url: `${siteUrl}/projects/${project.slug}`,
  }));

  return [...pages, ...projectPages];
}
