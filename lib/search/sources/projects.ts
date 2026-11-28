import { projects, projectHref } from "@/content/projects";
import { hasHow } from "@/components/projects/bodies";
import { SECTION, allNumbers, getExtra, numberId } from "@/components/projects/extras";
import type { SearchItem } from "../types";

/**
 * Projects, the sections of each project page, and every sourced number.
 * Numbers come from `metrics` in content/projects.ts plus the extra ones
 * in components/projects/extras.ts. Each lands on its own row of the
 * page's Numbers table, which the browser tints as the link's target; the
 * row has the same id as on /numbers/. `keywords` is the source: the
 * palette's preview shows it.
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
      keywords: [p.command, p.summary, extra?.headline, extra?.flow?.join(" "), p.stack.join(" "), p.areas.join(" ")]
        .filter(Boolean)
        .join(" "),
      suggested: p.flagship,
    });

    // Only when the page has the section; a private project may say too little for one.
    if (hasHow(p)) {
      items.push({
        id: `project-${p.slug}-how`,
        group: "Projects",
        title: `How ${p.name} works`,
        subtitle: extra?.flow?.join(" → ") ?? p.areas.join(", "),
        hint,
        href: `${href}#${SECTION.how.id}`,
        keywords: `${p.command ?? ""} architecture design diagram ${(extra?.stack ?? []).map((s) => `${s.layer} ${s.tools}`).join(" ")}`,
      });
    }

    if (extra?.decision) {
      items.push({
        id: `project-${p.slug}-decision`,
        group: "Projects",
        title: `${p.name}: ${SECTION.decision.title.toLowerCase()}`,
        subtitle: extra.decision.choice,
        hint,
        href: `${href}#${SECTION.decision.id}`,
        keywords: `trade-off constraint choice evidence ${extra.decision.constraint}`,
      });
    }

    allNumbers(p).forEach((m, i) => {
      items.push({
        id: `project-${p.slug}-n${i}`,
        group: "Numbers",
        title: m.value,
        subtitle: m.label,
        hint: p.name,
        href: `${href}#${numberId(p.slug, i)}`,
        keywords: m.source,
      });
    });
  }
  return items;
}
