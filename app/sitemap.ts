import type { MetadataRoute } from "next";
import { allProjects } from "@/content/projects";
import { research } from "@/content/research";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Every page on the site. New projects and research entries are added automatically. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  return [
    { url: url("/"), priority: 1 },
    { url: url("/projects/"), priority: 0.9 },
    { url: url("/research/"), priority: 0.8 },
    { url: url("/about/"), priority: 0.8 },
    ...allProjects.map((p) => ({ url: url(`/projects/${p.slug}/`), priority: p.selected ? 0.8 : 0.6 })),
    ...research.map((e) => ({ url: url(`/research/${e.slug}/`), priority: 0.7 })),
  ];
}
