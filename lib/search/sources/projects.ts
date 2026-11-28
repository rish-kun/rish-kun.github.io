import { projects, projectHref } from "@/content/projects";
import type { SearchItem } from "../types";

/**
 * Projects and their numbers. Stage 2 (projects) owns this file: when the
 * detail pages get section anchors (e.g. #how-it-works, #numbers), add
 * items for them here and point the number items at the right anchor.
 */
export function projectItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const p of projects) {
    items.push({
      id: `project-${p.slug}`,
      group: "Projects",
      title: p.name,
      subtitle: p.short,
      hint: p.visibility === "private" ? "Private" : p.year,
      href: projectHref(p.slug),
      keywords: [p.command, p.summary, p.stack.join(" "), p.areas.join(" ")].filter(Boolean).join(" "),
      suggested: p.flagship,
    });
    p.metrics.forEach((m, i) => {
      items.push({
        id: `project-${p.slug}-n${i}`,
        group: "Numbers",
        title: m.value,
        subtitle: m.label,
        hint: p.name,
        href: projectHref(p.slug),
        keywords: m.source,
      });
    });
  }
  return items;
}
