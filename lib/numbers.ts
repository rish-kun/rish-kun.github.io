import { experience } from "@/content/experience";
import { projects, projectHref } from "@/content/projects";
import { researchHref } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import { SECTION, allNumbers } from "@/components/projects/extras";
import { CHAPTER, aboutSections, numbered, projectNo, researchByNo, researchNo, researchSections } from "./handbook";

/** One line of Appendix B: a number, what it measures, its source, and where it is printed. */
export interface IndexedNumber {
  value: string;
  label: string;
  source: string;
  /** Section address, e.g. "1.2" or "2.1.4". */
  no: string;
  href: string;
}

export interface NumberGroup {
  id: string;
  title: string;
  /** The page the numbers belong to. */
  where: { no: string; title: string; href: string };
  items: IndexedNumber[];
}

/**
 * Every sourced number on the site, grouped by the page it belongs to.
 * Nothing is typed in here: projects come from `metrics` and the extras,
 * research from content/research/numbers.ts, and roles from `numbers` in
 * content/experience.ts, whose source is the resume entry for that role.
 */
export function numberIndex(): NumberGroup[] {
  const groups: NumberGroup[] = [];

  for (const p of projects) {
    const no = projectNo(p.slug)!;
    const href = projectHref(p.slug);
    const items = allNumbers(p).map((m) => ({
      value: m.value,
      label: m.label,
      source: m.source,
      no,
      href: `${href}#${SECTION.numbers.id}`,
    }));
    if (items.length) groups.push({ id: `p-${p.slug}`, title: p.name, where: { no, title: p.name, href }, items });
  }

  for (const e of researchByNo) {
    const no = researchNo(e.slug)!;
    const href = researchHref(e.slug);
    const sections = researchSections(e.slug);
    const items = (researchNumbers[e.slug] ?? []).map((n) => ({
      value: n.value,
      label: n.label,
      source: n.source,
      no: sections.find((s) => s.id === n.section)?.no ?? no,
      href: `${href}#${n.section}`,
    }));
    if (items.length) {
      groups.push({ id: `r-${e.slug}`, title: e.navTitle ?? e.title, where: { no, title: e.title, href }, items });
    }
  }

  const exp = numbered(CHAPTER.about.no, aboutSections).find((s) => s.id === "experience");
  if (exp) {
    const items = experience.flatMap((r) =>
      (r.numbers ?? []).map((n) => ({
        value: n.value,
        label: n.label,
        source: `Resume · ${r.title.split(",")[0]}, ${r.org.split(",")[0]}`,
        no: exp.no,
        href: `${CHAPTER.about.href}#exp-${r.id}`,
      })),
    );
    if (items.length) {
      groups.push({
        id: "experience",
        title: exp.title,
        where: { no: exp.no, title: exp.title, href: `${CHAPTER.about.href}#${exp.id}` },
        items,
      });
    }
  }

  return groups;
}
