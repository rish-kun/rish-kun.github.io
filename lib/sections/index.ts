import { projectSections } from "./projects";
import { researchSections } from "./research";
import { siteSections } from "./site";
import type { PageSection } from "./types";

export type { PageSection } from "./types";

/** Path (with trailing slash) → that page's sections. Built once, in the root layout. */
export function sectionsByPath(): Record<string, PageSection[]> {
  return { ...siteSections(), ...projectSections(), ...researchSections() };
}
