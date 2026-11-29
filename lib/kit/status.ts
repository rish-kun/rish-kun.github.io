import { standing } from "@/content/now";
import type { Project } from "@/content/projects";

/**
 * "Building now" is not a field set by hand. A project has it only when the
 * "Building" row of content/now.ts names it, so a card can't drift from
 * what the Now page says. Every other project shows its year instead.
 * Ported from design/kb-wiki (content/wiki.ts).
 */
const buildingRow = standing.find((row) => row.when === "Building");

export function isBuildingNow(project: Pick<Project, "name">): boolean {
  return !!buildingRow && buildingRow.lead.toLowerCase().includes(project.name.toLowerCase());
}

export type ProjectStatus = { kind: "building"; label: "Building now" } | { kind: "year"; label: string };

/** The one status a card shows: "Building now", or the project's year. */
export function statusOf(project: Pick<Project, "name" | "year">): ProjectStatus {
  return isBuildingNow(project) ? { kind: "building", label: "Building now" } : { kind: "year", label: project.year };
}
