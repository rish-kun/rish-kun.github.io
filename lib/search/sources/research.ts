import { research, researchHref, typeLabel, formatEntryDate } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import type { SearchItem } from "../types";

/**
 * Research entries, their sections, and their results. Sections come from
 * `sections` in each entry's meta.ts; results come from
 * content/research/numbers.ts and land in the "Numbers" group, pointing at
 * the line of the exhibit that shows them (`lit`), or at the section they
 * appear in.
 */
export function researchItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const e of research) {
    const short = e.navTitle ?? e.title;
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
        href: `${researchHref(e.slug)}#${n.lit ? `lit-${n.lit}` : n.section}`,
        keywords: n.source,
      });
    });
  }
  return items;
}
