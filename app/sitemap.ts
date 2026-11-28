import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { research } from "@/content/research";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Every page on the site. Projects and research entries come from their content files. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly",
    priority,
  });
  return [
    page("/", 1),
    page("/projects/", 0.9),
    page("/research/", 0.8),
    page("/about/", 0.8),
    ...projects.map((p) => page(`/projects/${p.slug}/`, p.flagship ? 0.8 : 0.6)),
    ...research.map((e) => page(`/research/${e.slug}/`, 0.7)),
  ];
}
