import { research, researchHref, typeLabel, formatEntryDate } from "@/content/research";
import type { SearchItem } from "../types";

/**
 * Research entries and their sections. Stage 2 (research) owns this file.
 * Sections come from `sections` in each entry's meta.ts, so filling those
 * in is usually all that's needed; add number items here if an entry
 * states results worth finding by value.
 */
export function researchItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const e of research) {
    items.push({
      id: `research-${e.slug}`,
      group: "Research",
      title: e.title,
      subtitle: typeLabel[e.type],
      hint: formatEntryDate(e),
      href: researchHref(e.slug),
      keywords: `${e.abstract} ${e.tags.join(" ")}`,
    });
    for (const s of e.sections ?? []) {
      items.push({
        id: `research-${e.slug}-${s.id}`,
        group: "Research",
        title: s.title,
        subtitle: e.navTitle ?? e.title,
        href: `${researchHref(e.slug)}#${s.id}`,
      });
    }
  }
  return items;
}
