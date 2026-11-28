/**
 * How pages look in the wiki: the icon and hue of each project and research
 * entry, and the hue each area, type and status is drawn in. Nothing here
 * is a fact about the work; facts stay in projects.ts, research/ and now.ts.
 *
 * Adding a project or an entry without a line here is fine: it gets the
 * default icon in grey. See CONTENT.md.
 */
import type { IconName } from "@/components/ui/Icon";
import { standing } from "./now";
import type { Project, ProjectArea } from "./projects";
import type { ResearchStatus, ResearchType } from "./research/schema";

export type Hue = "grey" | "clay" | "amber" | "green" | "teal" | "blue" | "violet" | "rose";

export interface Look {
  icon: IconName;
  hue: Hue;
}

/** One glyph and one hue per project, used by the tree, cards, covers and links. */
export const projectLook: Record<string, Look> = {
  "claude-tracker": { icon: "p-bars", hue: "clay" },
  "semantic-cache": { icon: "p-rows", hue: "teal" },
  "bits-fest-backend": { icon: "p-ticket", hue: "rose" },
  "university-admin-systems": { icon: "p-building", hue: "green" },
  "agent-harness": { icon: "p-loop", hue: "violet" },
  hushnote: { icon: "p-wave", hue: "blue" },
  dealproof: { icon: "p-check", hue: "amber" },
  openlane: { icon: "p-lane", hue: "grey" },
};

export const researchLook: Record<string, Look> = {
  "evaluating-semantic-caching": { icon: "flask", hue: "teal" },
  "self-evolving-agent-harness": { icon: "note", hue: "violet" },
};

export const DEFAULT_PROJECT_LOOK: Look = { icon: "file", hue: "grey" };
export const DEFAULT_RESEARCH_LOOK: Look = { icon: "note", hue: "grey" };

export const lookOfProject = (slug: string): Look => projectLook[slug] ?? DEFAULT_PROJECT_LOOK;
export const lookOfResearch = (slug: string): Look => researchLook[slug] ?? DEFAULT_RESEARCH_LOOK;

/** Chip colour by meaning. A hue is never decoration. */
export const areaHue: Record<ProjectArea, Hue> = {
  Backend: "blue",
  Infrastructure: "teal",
  "AI agents": "violet",
  "Developer tools": "amber",
  Apps: "rose",
};

export const AREAS: ProjectArea[] = ["Backend", "Infrastructure", "AI agents", "Developer tools", "Apps"];

export const typeHue: Record<ResearchType, Hue> = {
  study: "blue",
  experiment: "teal",
  notes: "amber",
  paper: "violet",
};

export const statusLook: Record<ResearchStatus, { hue: Hue; mark: "dot" | "ring" }> = {
  "in-progress": { hue: "amber", mark: "dot" },
  "working-notes": { hue: "grey", mark: "ring" },
  published: { hue: "green", mark: "dot" },
  archived: { hue: "grey", mark: "dot" },
};

/**
 * "Building now" is not a field I set by hand. A project has it only when
 * the "Building" row of content/now.ts names it, so the chip can't drift
 * from what the Now page says. Every other project shows its year instead.
 */
const buildingRow = standing.find((row) => row.when === "Building");

export function isBuildingNow(project: Pick<Project, "name">): boolean {
  return !!buildingRow && buildingRow.lead.toLowerCase().includes(project.name.toLowerCase());
}
