import { projects, projectHref } from "@/content/projects";
import { sectionsOf } from "@/components/projects/extras";
import type { PageSection } from "./types";

/** The H2s of the projects index. The page imports this list for its own "On this page". */
export const indexSections: PageSection[] = [
  { id: "start-here", title: "Start here" },
  { id: "more", title: "More work" },
  { id: "by-area", title: "By area" },
];

/**
 * Sections of the projects index and of each project page, listed in the
 * sidebar under the current page. A project's sections come from
 * components/projects/extras.ts (`rows`, then Numbers, Stack, Links and
 * Research), the same list the page renders its headings from.
 */
export function projectSections(): Record<string, PageSection[]> {
  const out: Record<string, PageSection[]> = { "/projects/": indexSections };
  for (const p of projects) out[projectHref(p.slug)] = sectionsOf(p);
  return out;
}
