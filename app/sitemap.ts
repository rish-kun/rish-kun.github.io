import type { MetadataRoute } from "next";
import { projectHref, projects } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Every page on the site, built from the content files. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    priority,
  });
  return [
    page("/", 1),
    page("/projects/", 0.9),
    ...projects.map((p) => page(projectHref(p.slug), p.flagship ? 0.9 : 0.7)),
    page("/research/", 0.8),
    ...research.map((e) => page(researchHref(e.slug), 0.7)),
    page("/about/", 0.8),
    page("/now/", 0.6),
    page("/glossary/", 0.4),
    page("/numbers/", 0.5),
  ];
}
