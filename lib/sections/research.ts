import { research, researchHref } from "@/content/research";
import type { PageSection } from "./types";

/**
 * Sections of each research page, listed in the sidebar under the current
 * entry. They come from `sections` in the entry's meta.ts. Owned by the
 * research builder: add the index page's sections here if it grows any.
 */
export function researchSections(): Record<string, PageSection[]> {
  const out: Record<string, PageSection[]> = {};
  for (const e of research) {
    if (e.sections?.length) out[researchHref(e.slug)] = e.sections.map((s) => ({ id: s.id, title: s.title }));
  }
  return out;
}
