import type { MetadataRoute } from "next";
import { projectHref, projects } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, site.url).toString();
  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    { url: url("/projects/"), changeFrequency: "monthly", priority: 0.9 },
    { url: url("/research/"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/about/"), changeFrequency: "yearly", priority: 0.7 },
    ...projects.map((p) => ({ url: url(projectHref(p.slug)), changeFrequency: "yearly" as const, priority: p.featured ? 0.8 : 0.6 })),
    ...research.map((r) => ({ url: url(researchHref(r.slug)), changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
