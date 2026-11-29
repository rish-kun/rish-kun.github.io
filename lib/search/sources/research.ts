import { getProject } from "@/content/projects";
import { research, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import type { SearchItem } from "../types";

/**
 * Research entries, their sections, and their results. Sections come from
 * `sections` in each entry's meta.ts; results come from
 * content/research/numbers.ts and land in the "Numbers" group, pointing at
 * the table or figure that shows them (or the section they appear in).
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
      // Also found by its status ("working notes") and by the project it belongs to.
      keywords: [e.abstract, e.tags.join(" "), statusLabel[e.status], e.project ? getProject(e.project)?.name : ""]
        .filter(Boolean)
        .join(" "),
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
        href: `${researchHref(e.slug)}#${n.target ?? n.section}`,
        keywords: n.source,
      });
    });
  }
  return items;
}
