import { research, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import type { SearchItem } from "../types";

/** Every entry ends with these two sections; the entry template numbers them after the body's own. */
const END_MATTER = [
  { id: "notes", title: "Notes" },
  { id: "sources", title: "Sources" },
];

/**
 * Research entries, their sections, and their results. Sections come from
 * `sections` in each entry's meta.ts, followed by Notes and Sources, so
 * every numbered address on an entry page (2.1.4, 2.1.10) can be typed
 * into ⌘K; lib/search/index.ts fills in the number from the href. Results
 * come from content/research/numbers.ts and land in the "Numbers" group,
 * pointing at the section they appear in.
 */
export function researchItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const e of research) {
    const short = e.navTitle ?? e.title;
    items.push({
      id: `research-${e.slug}`,
      group: "Research",
      title: e.title,
      subtitle: `${typeLabel[e.type]}, ${statusLabel[e.status].toLowerCase()}`,
      hint: formatEntryDate(e),
      href: researchHref(e.slug),
      keywords: `${e.abstract} ${e.tags.join(" ")}`,
    });
    for (const s of [...(e.sections ?? []), ...END_MATTER]) {
      items.push({
        id: `research-${e.slug}-${s.id}`,
        group: "Research",
        title: s.title,
        subtitle: short,
        href: `${researchHref(e.slug)}#${s.id}`,
      });
    }
    (researchNumbers[e.slug] ?? []).forEach((n, i) => {
      if (!e.sections?.some((s) => s.id === n.section)) {
        throw new Error(`research/${e.slug}: number "${n.value}" points at unknown section "${n.section}"`);
      }
      items.push({
        id: `research-${e.slug}-n${i}`,
        group: "Numbers",
        title: n.value,
        subtitle: n.label,
        hint: short,
        href: `${researchHref(e.slug)}#${n.section}`,
        keywords: n.source,
      });
    });
  }
  return items;
}
