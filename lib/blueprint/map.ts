/**
 * The work map on Home: projects, research entries and roles as nodes, and a
 * line only where the content files already tie two of them together.
 *
 * Nothing here is typed in twice. Nodes are read from content/projects.ts,
 * content/research and content/experience.ts. Links come from:
 *   - `project` on a research entry (and `research` on a project), and
 *   - ROLE_BUILT below, which is checked against the content at build time.
 * A link that the content stops backing fails the build instead of staying
 * on the map.
 */
import { experience, formatRange } from "@/content/experience";
import { projectHref, projects } from "@/content/projects";
import {
  formatEntryDate,
  research,
  researchHref,
  statusLabel,
  typeLabel,
  type ResearchType,
} from "@/content/research";
import { extras } from "@/components/projects/extras";
import type { KitIconName } from "@/components/kit/Icon";
import { lookOfProject, lookOfResearch, type Hue } from "@/lib/kit/looks";
import { isBuildingNow } from "@/lib/kit/status";

export type MapKind = "project" | "research" | "role";

export interface MapTrace {
  /** Reads before the other node's name: "Evaluated in", "Built in the role". */
  verb: string;
  /** The node at the other end. */
  id: string;
  /** Its full name. */
  label: string;
  /** Its name as the box shows it. */
  short: string;
  href: string;
}

export interface MapNode {
  id: string;
  kind: MapKind;
  href: string;
  /** What the box says. */
  label: string;
  /** The full name, for the readout and for screen readers. */
  title: string;
  icon: KitIconName;
  /** Tile colour; roles are neutral. */
  hue?: Hue;
  /** Short facts under the name: kind, when, status. */
  meta: string[];
  /** One line on what it is. */
  line: string;
  /** Being built, or a role held, right now. */
  live: boolean;
  private: boolean;
  traces: MapTrace[];
}

export interface MapEdge {
  from: string;
  to: string;
}

export interface MapLane {
  kind: MapKind;
  title: string;
  icon: KitIconName;
  nodes: MapNode[];
}

/**
 * Research entries have no one-line form in their meta, and the abstracts run
 * to three sentences. These are the abstracts cut down, with no new facts.
 */
const RESEARCH_LINE: Record<string, string> = {
  "evaluating-semantic-caching": "An offline eval over 190 labelled prompts in 25 clusters, 50 of them hard negatives.",
  "self-evolving-agent-harness": "Design notes on a fixed kernel, ordered plugins, a proposer and a noise gate.",
};

/**
 * Role → project, where the project was built in that role. Each pair is
 * verified below: the role's dates and organisation must match the
 * project's "when" and "Built for" on its page (components/projects/extras.ts).
 */
const ROLE_BUILT: { role: string; project: string }[] = [{ role: "dvm-fest-backends", project: "bits-fest-backend" }];

/** project → entry reads as the first verb; entry → project as the second. */
const RESEARCH_VERB: Record<ResearchType, [string, string]> = {
  study: ["Evaluated in", "Evaluates"],
  experiment: ["Tested in", "Tests"],
  notes: ["Written up in", "Notes on"],
  paper: ["Written up in", "Paper on"],
};

const pid = (slug: string) => `p-${slug}`;
const rid = (slug: string) => `r-${slug}`;
const xid = (id: string) => `x-${id}`;

export function buildWorkMap(): { lanes: MapLane[]; nodes: MapNode[]; edges: MapEdge[] } {
  // Building-now projects first, otherwise the order of content/projects.ts.
  const ordered = [...projects.filter((p) => isBuildingNow(p)), ...projects.filter((p) => !isBuildingNow(p))];

  const projectNodes: MapNode[] = ordered.map((p) => {
    const look = lookOfProject(p.slug);
    const building = isBuildingNow(p);
    return {
      id: pid(p.slug),
      kind: "project",
      href: projectHref(p.slug),
      label: p.name,
      title: p.name,
      icon: look.icon,
      hue: look.hue,
      meta: ["Project", p.year, building && "Building now", p.visibility === "private" && "Private"].filter(
        (m): m is string => !!m,
      ),
      line: p.short,
      live: building,
      private: p.visibility === "private",
      traces: [],
    };
  });

  const researchNodes: MapNode[] = research.map((e) => {
    const look = lookOfResearch(e.slug);
    return {
      id: rid(e.slug),
      kind: "research",
      href: researchHref(e.slug),
      label: e.navTitle ?? e.title,
      title: e.title,
      icon: look.icon,
      hue: look.hue,
      meta: [typeLabel[e.type], formatEntryDate(e), statusLabel[e.status]],
      line: RESEARCH_LINE[e.slug] ?? e.tags.join(", "),
      live: false,
      private: false,
      traces: [],
    };
  });

  const roleNodes: MapNode[] = experience.map((r) => ({
    id: xid(r.id),
    kind: "role",
    href: `/about/#exp-${r.id}`,
    // "CoSTAAn, Head of Fest & Department" → "CoSTAAn": the box takes the title up to its first comma.
    label: r.title.split(",")[0],
    title: r.title,
    icon: "briefcase",
    meta: ["Role", formatRange(r.start, r.end)],
    line: `${r.org}. ${r.short}.`,
    live: r.end === "present",
    private: false,
    traces: [],
  }));

  const nodes = [...projectNodes, ...researchNodes, ...roleNodes];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const edges: MapEdge[] = [];

  const link = (from: string, to: string, verbs: [string, string]) => {
    const a = byId.get(from);
    const b = byId.get(to);
    if (!a || !b) throw new Error(`work map: no node for ${!a ? from : to}`);
    if (edges.some((e) => e.from === from && e.to === to)) return;
    edges.push({ from, to });
    a.traces.push({ verb: verbs[0], id: b.id, label: b.title, short: b.label, href: b.href });
    b.traces.push({ verb: verbs[1], id: a.id, label: a.title, short: a.label, href: a.href });
  };

  for (const e of research) {
    if (e.project) link(pid(e.project), rid(e.slug), RESEARCH_VERB[e.type]);
  }
  for (const p of projects) {
    for (const slug of p.research ?? []) {
      const e = research.find((x) => x.slug === slug);
      if (e) link(pid(p.slug), rid(slug), RESEARCH_VERB[e.type]);
    }
  }

  for (const pair of ROLE_BUILT) {
    const role = experience.find((r) => r.id === pair.role);
    const extra = extras[pair.project];
    if (!role || !extra) throw new Error(`work map: ${pair.role} → ${pair.project} names something that is gone`);
    if (extra.when !== formatRange(role.start, role.end) || extra.context?.value !== role.org) {
      throw new Error(
        `work map: ${pair.role} → ${pair.project} is no longer backed by the content (dates or organisation differ)`,
      );
    }
    link(xid(pair.role), pid(pair.project), ["Built", "Built in the role"]);
  }

  return {
    lanes: [
      { kind: "project", title: "Projects", icon: "projects", nodes: projectNodes },
      { kind: "research", title: "Research", icon: "research", nodes: researchNodes },
      { kind: "role", title: "Roles", icon: "briefcase", nodes: roleNodes },
    ],
    nodes,
    edges,
  };
}
