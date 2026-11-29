import { projects, projectHref } from "@/content/projects";
import { SECTION, allNumbers, getExtra, numberId, plain, stackOf } from "@/components/projects/extras";
import type { SearchItem } from "../types";

/**
 * Projects, their decision records, the sections of each project page, and every sourced number.
 * Numbers come from `metrics` in content/projects.ts plus the extra ones
 * in components/projects/extras.ts, and each lands on its own row of the
 * page's Numbers list.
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
        extra?.tension && plain(extra.tension),
        extra?.flow?.join(" "),
        stackOf(p).join(" "),
        p.areas.join(" "),
      ]
        .filter(Boolean)
        .join(" "),
      suggested: p.flagship,
    });

    // The decision record at the top of the page, findable by what was decided.
    const record = extra?.decision;
    if (record) {
      items.push({
        id: `project-${p.slug}-decision`,
        group: "Projects",
        title: record.title,
        subtitle: `Decision record, ${p.name}`,
        hint,
        href: `${href}#${SECTION.decision.id}`,
        keywords: plain(`decision constraint choice evidence trade-off why ${record.constraint} ${record.choice} ${record.evidence}`),
      });
    }

    // A page without a "How it works" section has no such anchor to land on.
    if (!extra?.noHow) {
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

    allNumbers(p).forEach((m, i) => {
      items.push({
        id: `project-${p.slug}-n${i}`,
        group: "Numbers",
        title: m.value,
        subtitle: m.label,
        hint: p.name,
        href: `${href}#${numberId(i)}`,
        keywords: m.source,
      });
    });
  }
  return items;
}
