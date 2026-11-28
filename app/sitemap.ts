import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { research } from "@/content/research";
import { site } from "@/content/site";

export const dynamic = "force-static";

/** Every page, with the trailing slash the export uses. New projects and research entries are picked up from content/. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/projects/",
    ...projects.map((p) => `/projects/${p.slug}/`),
    "/research/",
    ...research.map((e) => `/research/${e.meta.slug}/`),
    "/about/",
  ];
  return paths.map((path) => ({
    url: `${site.url}${path}`,
    priority: path === "/" ? 1 : path.split("/").length > 3 ? 0.6 : 0.8,
  }));
}
