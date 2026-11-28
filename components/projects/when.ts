/**
 * When a project happened and whether it is in progress, both read from
 * content that already says so. Nothing here is typed in by hand.
 *
 *   month tag    content/now.ts: the `log` row with `project: <slug>` and a
 *                `dated` source, or the résumé dates of the role named by
 *                `role` in extras.ts. Otherwise the project's year.
 *   in progress  content/now.ts: the "Building" row in `standing` names it.
 *
 * No JSX in this file: the ⌘K index may import it.
 */
import { experience, formatRange } from "@/content/experience";
import { log, standing } from "@/content/now";
import type { Project } from "@/content/projects";
import { calverRange } from "@/lib/changelog";
import { monthLabel } from "@/lib/timeline";
import { getExtra } from "./extras";

export interface ProjectWhen {
  /** Mono tag: "2026.11", "2026.06 – 2026.07", "2025 – 2026". */
  tag: string;
  /** The same in words, for `aria-label` and plain text: "Nov 2026". */
  label: string;
  /** What backs a month. Absent when the tag is only a year. */
  source?: string;
  /** The month's place in the changelog, when it has one. */
  changelog?: string;
}

const calver = (ym: string) => ym.replace("-", ".");

export function projectWhen(p: Project): ProjectWhen {
  const row = log.find((r) => r.project === p.slug && r.month && r.dated);
  if (row?.month) {
    const source =
      row.dated === "timeline" ? `timeline.json · ${row.month}${row.theme ? ` · “${row.theme}”` : ""}` : "Résumé";
    const changelog = `/changelog/#m-${row.month}`;
    return row.since
      ? {
          tag: calverRange(row.since, row.month),
          label: `${monthLabel(row.since, true)} to ${monthLabel(row.month, true)}`,
          source,
          changelog,
        }
      : { tag: calver(row.month), label: monthLabel(row.month, true), source, changelog };
  }

  const roleId = getExtra(p.slug)?.role;
  if (roleId) {
    const role = experience.find((r) => r.id === roleId);
    if (!role) throw new Error(`components/projects/extras.ts: no role "${roleId}" for ${p.slug}.`);
    return {
      tag: calverRange(role.start, role.end),
      label: formatRange(role.start, role.end),
      source: `Résumé · ${role.org.split(",")[0]}`,
    };
  }

  return { tag: p.year.replace(/\s*–\s*/, " – "), label: p.year };
}

/** True when the "Building" line of the changelog names this project. */
export function inProgress(p: Project): boolean {
  const name = p.name.toLowerCase();
  return standing.some((r) => r.when === "Building" && r.lead.toLowerCase().includes(name));
}

/**
 * A source as it is printed. The content files write "Resume"; interface
 * text on this site says "Résumé", so the label is spelled that way here.
 */
export const sourceLabel = (source: string) => source.replace(/^Resume\b/, "Résumé");

/** A project's sourced numbers, with their sources spelled for display. */
export const shown = <T extends { source: string }>(items: T[]): T[] =>
  items.map((m) => ({ ...m, source: sourceLabel(m.source) }));

/** "AI agents" → "ai-agents", for the index filter. */
export const areaSlug = (area: string) => area.toLowerCase().replace(/\s+/g, "-");

/**
 * Tidies a list of sources for the `src` line: sections of the same file are
 * listed after it once. Same rule as the changelog's own source line.
 */
export function compactSources(sources: string[]): string[] {
  const out: string[] = [];
  const files = new Map<string, number>();
  for (const src of new Set(sources)) {
    const cut = src.indexOf(", “");
    const file = cut > 0 ? src.slice(0, cut) : null;
    if (file && files.has(file)) out[files.get(file)!] += src.slice(cut);
    else {
      if (file) files.set(file, out.length);
      out.push(src);
    }
  }
  return out;
}
