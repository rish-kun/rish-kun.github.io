import type { PageSection } from "./types";

/**
 * Sections of each project page, listed in the sidebar under the current
 * project. Owned by the projects builder: return `{ "/projects/<slug>/":
 * [{ id, title }, …] }` with the ids of the H2s on that page. Empty until
 * the project pages are rebuilt as rows.
 */
export function projectSections(): Record<string, PageSection[]> {
  return {};
}
