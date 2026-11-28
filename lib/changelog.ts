import { experience, type Role } from "@/content/experience";
import { log, standing, type NowRow } from "@/content/now";
import { getProject } from "@/content/projects";
import { research, researchHref, statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import { formatCount, monthLabel, type Timeline } from "@/lib/timeline";

/**
 * The changelog: one stream made from what is already in content/.
 *
 *   content/now.ts          → "In progress" (standing) and "Shipped" (log)
 *   content/research/       → one entry per research document
 *   content/experience.ts   → roles that no row in now.ts already covers
 *   timeline.json           → commit counts, looked up, never typed in
 *
 * Nothing here adds a fact. A tag shows a month only when the row says what
 * backs it (`dated`), a number is printed only with its source, and a commit
 * count is read from the timeline at build time.
 */

export type ChangeKind = "project" | "research" | "role";

export const kindLabel: Record<ChangeKind, string> = { project: "project", research: "research", role: "role" };
/** The mark printed before the kind, like a diff: added, changed, held. */
export const kindMark: Record<ChangeKind, string> = { project: "+", research: "~", role: "@" };

export interface ChangeStat {
  value: string;
  label: string;
  source: string;
}

export interface ChangeEntry {
  id: string;
  kind: ChangeKind;
  state: "now" | "shipped";
  /** Gutter tag: "now", "2026.11", "2026.06 – 2026.07", "2026.05 →", "2026". */
  tag: string;
  /** Spoken form of the tag. */
  tagLabel: string;
  /** Set on the first entry of a month, so the commit chart can link to "#m-2026-11". */
  anchor?: string;
  /** Bold opening words. */
  lead: string;
  /** Where the lead links, when the entry is a document of its own. */
  leadHref?: string;
  /** The rest of the sentence. */
  rest: string;
  /** A count stated in `rest` that the timeline confirms; rendered as a receipt in place. */
  inline?: { text: string; source: string };
  link?: { label: string; href: string };
  /** Short status words after the kind ("Study", "In progress", "Private"). */
  badges: { label: string; tone: "neutral" | "progress" | "ring" | "ok" }[];
  stats: ChangeStat[];
  /** The always-visible source line under the entry. */
  src: string[];
  /** Shown on Home as well as on /changelog/. */
  home: boolean;
  sortKey: string;
}

export interface Changelog {
  now: ChangeEntry[];
  shipped: ChangeEntry[];
  counts: Record<ChangeKind | "all", number>;
}

const calver = (ym: string) => ym.replace("-", ".");

function tagFor(row: Pick<NowRow, "when" | "month" | "since">): { tag: string; tagLabel: string } {
  const { month, since, when } = row;
  if (since && month) return { tag: `${calver(since)} – ${calver(month)}`, tagLabel: `${monthLabel(since, true)} to ${monthLabel(month, true)}` };
  if (since) return { tag: `${calver(since)} →`, tagLabel: `Since ${monthLabel(since, true)}` };
  if (month) return { tag: calver(month), tagLabel: monthLabel(month, true) };
  // A label that carries its own sourced years ("2024 – 2028") is kept; anything else is simply "now".
  return /\d{4}/.test(when) ? { tag: when, tagLabel: when } : { tag: "now", tagLabel: "Now" };
}

function commits(timeline: Timeline, theme: string, month: string): number | undefined {
  return timeline.months.find((m) => m.month === month)?.groups.find((g) => g.label === theme)?.commits;
}

const timelineSource = (month: string, theme: string) => `timeline.json · ${month} · “${theme}”`;

/** Numbers the sentence already states are not printed a second time. */
const notInText = (text: string) => (s: { value: string }) => !text.includes(s.value.replace(/^[~+]/, ""));

function fromRow(row: NowRow, i: number, state: ChangeEntry["state"], timeline: Timeline): ChangeEntry {
  if ((row.month || row.since) && !row.dated) {
    throw new Error(`content/now.ts: "${row.lead}" has a month but no \`dated\` source.`);
  }
  const kind = row.kind ?? "project";
  // A verb label ("Building") is the start of the sentence; a date or "Now" is not.
  const verb = !row.month && !row.since && !/\d|^now$|^ongoing$/i.test(row.when);
  const lead = verb ? `${row.when} ${row.lead}` : row.lead;
  const text = `${lead}${row.rest}`;
  const stats: ChangeStat[] = [];
  const src: string[] = [];
  let inline: ChangeEntry["inline"];

  if (row.dated === "resume") src.push("Résumé");

  if (row.theme && row.month) {
    const n = commits(timeline, row.theme, row.month);
    const source = timelineSource(row.month, row.theme);
    if (n !== undefined) {
      const stated = `${formatCount(n)} commits`;
      if (row.rest.includes(stated)) inline = { text: stated, source };
      else stats.push({ value: `+${formatCount(n)}`, label: `commits in ${monthLabel(row.month, true)}`, source });
      src.push(source);
    } else if (row.dated === "timeline") {
      src.push(`timeline.json · ${row.month}`);
    }
  } else if (row.theme) {
    // Still running: print the latest two months the timeline has for it.
    const recent = timeline.months
      .filter((m) => m.groups.some((g) => g.label === row.theme))
      .slice(-2)
      .reverse();
    for (const m of recent) {
      stats.push({
        value: `+${formatCount(commits(timeline, row.theme, m.month) ?? 0)}`,
        label: `commits in ${monthLabel(m.month, true)}`,
        source: timelineSource(m.month, row.theme),
      });
    }
    if (recent.length) src.push(`timeline.json · ${recent.map((m) => m.month).reverse().join(", ")} · “${row.theme}”`);
  }

  const project = row.project ? getProject(row.project) : undefined;
  if (row.project && !project) throw new Error(`content/now.ts: no project "${row.project}".`);
  if (project) {
    // The flagships' first number is on their pinned card; start from the second here.
    const own = project.metrics.filter((m) => !m.source.startsWith("timeline.json")).filter(notInText(text));
    stats.push(...own.slice(project.flagship ? 1 : 0).slice(0, 2));
  }

  const role = row.role ? experience.find((r) => r.id === row.role) : undefined;
  if (row.role && !role) throw new Error(`content/now.ts: no role "${row.role}".`);
  if (role) stats.push(...roleStats(role).filter(notInText(text)).slice(0, 2));

  for (const s of stats) if (!src.includes(s.source) && !s.source.startsWith("timeline.json")) src.push(s.source);

  const badges: ChangeEntry["badges"] = [];
  if (project?.visibility === "private") badges.push({ label: "Private", tone: "ring" });

  return {
    id: `${state}-${i}`,
    kind,
    state,
    ...tagFor(row),
    lead,
    rest: row.rest,
    inline,
    link: row.link,
    badges,
    stats,
    src,
    home: row.home !== false,
    sortKey: row.month ?? row.since ?? "",
  };
}

const roleSource = (r: Role) => `Résumé · ${r.org.split(",")[0]}`;
const roleStats = (r: Role): ChangeStat[] => (r.numbers ?? []).map((n) => ({ ...n, source: roleSource(r) }));

function fromRole(r: Role): ChangeEntry {
  const present = r.end === "present";
  const row = present ? { when: "", since: r.start } : { when: "", since: r.start, month: r.end };
  return {
    id: `role-${r.id}`,
    kind: "role",
    state: present ? "now" : "shipped",
    ...tagFor(row),
    lead: `${r.title}, ${r.org}.`,
    leadHref: `/about/#exp-${r.id}`,
    rest: ` ${r.context}`,
    badges: [],
    stats: roleStats(r).slice(0, 2),
    src: ["Résumé"],
    home: false,
    sortKey: present ? r.start : r.end,
  };
}

const researchTone = { "in-progress": "progress", "working-notes": "ring", published: "ok", archived: "neutral" } as const;

function fromResearch(e: ResearchEntry): ChangeEntry {
  const running = e.status === "in-progress" || e.status === "working-notes";
  const stats = (researchNumbers[e.slug] ?? []).slice(0, 2).map(({ value, label, source }) => ({ value, label, source }));
  // A research entry shows its year unless meta.ts carries a real, sourced date.
  const tag = e.date ? calver(e.date.slice(0, 7)) : String(e.year);
  return {
    id: `research-${e.slug}`,
    kind: "research",
    state: running ? "now" : "shipped",
    tag,
    tagLabel: e.date ? monthLabel(e.date.slice(0, 7), true) : String(e.year),
    lead: `${e.title}.`,
    leadHref: researchHref(e.slug),
    rest: ` ${e.abstract}`,
    badges: [
      { label: typeLabel[e.type], tone: "neutral" },
      { label: statusLabel[e.status], tone: researchTone[e.status] },
    ],
    stats,
    src: [...new Set(stats.map((s) => s.source))],
    home: true,
    sortKey: e.date?.slice(0, 7) ?? `${e.year}-00`,
  };
}

export function buildChangelog(timeline: Timeline): Changelog {
  const covered = new Set([...standing, ...log].map((r) => r.role).filter(Boolean));
  const roles = experience.filter((r) => !covered.has(r.id)).map(fromRole);
  const docs = research.map(fromResearch);

  const now = [
    ...standing.map((r, i) => fromRow(r, i, "now", timeline)),
    ...docs.filter((e) => e.state === "now"),
    ...roles.filter((e) => e.state === "now"),
  ];

  // Newest first; rows that share a month keep the order they were written in.
  const shipped = [
    ...log.map((r, i) => fromRow(r, i, "shipped", timeline)),
    ...docs.filter((e) => e.state === "shipped"),
    ...roles.filter((e) => e.state === "shipped"),
  ]
    .map((entry, i) => ({ entry, i }))
    .sort((a, b) => b.entry.sortKey.localeCompare(a.entry.sortKey) || a.i - b.i)
    .map(({ entry }) => entry);

  const seen = new Set<string>();
  for (const e of shipped) {
    if (/^\d{4}-\d{2}$/.test(e.sortKey) && !e.sortKey.endsWith("-00") && !seen.has(e.sortKey)) {
      seen.add(e.sortKey);
      e.anchor = `m-${e.sortKey}`;
    }
  }

  const all = [...now, ...shipped];
  const count = (k: ChangeKind) => all.filter((e) => e.kind === k).length;
  return {
    now,
    shipped,
    counts: { all: all.length, project: count("project"), research: count("research"), role: count("role") },
  };
}

/** "2026.05 →", "2026.05 – 2026.07": a role's dates as a tag. `end` may be "present". */
export const calverRange = (start: string, end: string) =>
  end === "present" ? `${calver(start)} →` : `${calver(start)} – ${calver(end)}`;
