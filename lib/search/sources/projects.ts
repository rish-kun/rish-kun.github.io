import { projects, projectHref } from "@/content/projects";
import { SECTION, allNumbers, getExtra, numberLit, projectRows } from "@/components/projects/extras";
import type { SearchItem } from "../types";

/**
 * Projects, the sections of each project page, and every sourced number.
 * Numbers come from `metrics` in content/projects.ts plus the extra ones
 * in components/projects/extras.ts. A number lands on its own line: a row
 * of the Numbers table on a flagship page, a receipt in the pane on the
 * others. The line lights up when you arrive.
 */
export function projectItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const p of projects) {
    const extra = getExtra(p.slug);
    const href = projectHref(p.slug);
    const hint = p.visibility === "private" ? "Private" : p.year;
    const rows = projectRows(p);

    items.push({
      id: `project-${p.slug}`,
      group: "Projects",
      title: p.name,
      subtitle: p.short,
      hint,
      href,
      keywords: [p.command, p.summary, extra?.headline, extra?.flow?.join(" "), p.stack.join(" "), p.areas.join(" ")]
        .filter(Boolean)
        .join(" "),
      suggested: p.flagship,
    });

    for (const row of rows) {
      if (row.id === SECTION.overview.id) continue;
      const how = row.id === SECTION.how.id;
      items.push({
        id: `project-${p.slug}-${how ? "how" : row.id}`,
        group: "Projects",
        title: how ? `How ${p.name} works` : `${p.name}: ${row.title}`,
        subtitle: how ? (extra?.flow?.join(" → ") ?? p.areas.join(", ")) : p.short,
        hint,
        href: `${href}#${row.id}`,
        keywords: how
          ? `${p.command ?? ""} architecture design diagram ${(extra?.stack ?? []).map((s) => `${s.layer} ${s.tools}`).join(" ")}`
          : `${p.command ?? ""} ${row.title}`,
      });
    }

    allNumbers(p).forEach((m, i) => {
      items.push({
        id: `project-${p.slug}-n${i}`,
        group: "Numbers",
        title: m.value,
        subtitle: m.label,
        hint: p.name,
        href: `${href}#lit-${numberLit(p.slug, i)}`,
        keywords: m.source,
      });
    });
  }
  return items;
}
