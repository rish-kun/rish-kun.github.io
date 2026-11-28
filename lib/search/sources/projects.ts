import { projects, projectHref } from "@/content/projects";
import { SECTION, allNumbers, getExtra } from "@/components/projects/extras";
import type { SearchItem } from "../types";

/**
 * Projects, the sections of each project page, and every sourced number.
 * Numbers come from `metrics` in content/projects.ts plus the extra ones
 * in components/projects/extras.ts, and land on the page's #numbers table.
 */
export function projectItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const p of projects) {
    const extra = getExtra(p.slug);
    const href = projectHref(p.slug);
    const hint = p.visibility === "private" ? "Private" : p.year;

    items.push({
      id: `project-${p.slug}`,
      group: "Projects",
      title: p.name,
      subtitle: p.short,
      hint,
      href,
      keywords: [
        p.command,
        p.summary,
        extra?.headline,
        extra?.flow?.join(" "),
        extra?.decision && `decision record ${extra.decision.choice}`,
        p.stack.join(" "),
        p.areas.join(" "),
      ]
        .filter(Boolean)
        .join(" "),
      suggested: p.flagship,
    });

    items.push({
      id: `project-${p.slug}-how`,
      group: "Projects",
      title: `How ${p.name} works`,
      subtitle: extra?.flow?.join(" → ") ?? p.areas.join(", "),
      hint,
      href: `${href}#${SECTION.how.id}`,
      keywords: `${p.command ?? ""} architecture design diagram ${(extra?.stack ?? []).map((s) => `${s.layer} ${s.tools}`).join(" ")}`,
    });

    allNumbers(p).forEach((m, i) => {
      items.push({
        id: `project-${p.slug}-n${i}`,
        group: "Numbers",
        title: m.value,
        subtitle: m.label,
        hint: p.name,
        href: `${href}#${SECTION.numbers.id}`,
        keywords: m.source,
      });
    });
  }
  return items;
}
