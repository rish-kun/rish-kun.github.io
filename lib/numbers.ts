import { experience } from "@/content/experience";
import { projects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import { allNumbers } from "@/components/projects/extras";

/**
 * The Numbers database: every sourced number on the site as one row, with
 * the page it belongs to and where it comes from. Nothing is typed in
 * here; rows are collected from the content files, so a number that is
 * added to a project, a research entry or a role appears on /numbers/ and
 * in its receipt without another edit.
 */
export interface NumberRow {
  /** Anchor on /numbers/. Stable for as long as the row keeps its place in its content file. */
  id: string;
  value: string;
  label: string;
  source: string;
  /** The page the number belongs to. */
  page: string;
  /** Where on that page it appears, when the content file says so. */
  href: string;
  group: "Projects" | "Research" | "Experience";
}

/**
 * Role numbers in content/experience.ts carry no source field. They are
 * the figures from my resume, so the row names the resume section each
 * role sits in.
 */
const ROLE_SOURCE: Record<string, string> = {
  costaan: "Resume · Positions of Responsibility",
  "wall-street-club": "Resume · Positions of Responsibility",
  vitalize: "Resume · Experience",
};

/** Where the resume states a figure in another unit, the row says so. */
const ROLE_SOURCE_NOTE: Record<string, string> = {
  "costaan:₹1.6 Cr+": "Resume · Positions of Responsibility (written there as $190K+)",
};

/** The source of a role's number, or undefined when the role isn't on the resume map above. */
export function roleNumberSource(roleId: string, value: string): string | undefined {
  return ROLE_SOURCE_NOTE[`${roleId}:${value}`] ?? ROLE_SOURCE[roleId];
}

export function allNumberRows(): NumberRow[] {
  const rows: NumberRow[] = [];

  for (const p of projects) {
    allNumbers(p).forEach((m, i) => {
      rows.push({
        id: `${p.slug}-${i + 1}`,
        value: m.value,
        label: m.label,
        source: m.source,
        page: projectHref(p.slug),
        href: `${projectHref(p.slug)}#numbers`,
        group: "Projects",
      });
    });
  }

  for (const e of research) {
    (researchNumbers[e.slug] ?? []).forEach((n, i) => {
      rows.push({
        id: `${e.slug}-${i + 1}`,
        value: n.value,
        label: n.label,
        source: n.source,
        page: researchHref(e.slug),
        href: `${researchHref(e.slug)}#${n.section}`,
        group: "Research",
      });
    });
  }

  for (const r of experience) {
    if (!ROLE_SOURCE[r.id]) continue;
    (r.numbers ?? []).forEach((n, i) => {
      rows.push({
        id: `${r.id}-${i + 1}`,
        value: n.value,
        label: n.label,
        source: roleNumberSource(r.id, n.value)!,
        page: "/about/",
        href: `/about/#exp-${r.id}`,
        group: "Experience",
      });
    });
  }

  return rows;
}

const rows = allNumberRows();

/**
 * The row behind a receipt, matched on the value as shown and its source.
 * `page` narrows it when the same figure appears on more than one page.
 */
export function findNumber(value: string, source: string, page?: string): NumberRow | undefined {
  const v = value.trim();
  const matches = rows.filter((r) => r.value === v && r.source === source);
  return (page && matches.find((r) => r.page === page)) || matches[0];
}
