import { research } from "@/content/research";
import type { PageSection } from "./types";

/**
 * Sections of the pages the foundation owns. Each page imports its list
 * from here for its headings, and the sidebar lists the same sections under
 * the current page, so the two cannot drift apart.
 */
export const homeSections: PageSection[] = [
  { id: "work", title: "Selected work" },
  { id: "now", title: "Now" },
  { id: "research", title: "Latest research" },
  { id: "experience", title: "Experience" },
  { id: "contact", title: "Contact" },
];

export const nowSections: PageSection[] = [
  { id: "now", title: "Right now" },
  { id: "log", title: "Log" },
  { id: "activity", title: "Commit timeline" },
];

export const aboutSections: PageSection[] = [
  { id: "working-on", title: "What I’m working on" },
  { id: "how-i-work", title: "How I work" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "education", title: "Education" },
  { id: "background", title: "Background" },
  { id: "contact", title: "Contact" },
];

export function siteSections(): Record<string, PageSection[]> {
  // Home leaves "Latest research" out when there is nothing to list.
  const home = research.length ? homeSections : homeSections.filter((s) => s.id !== "research");
  return { "/": home, "/now/": nowSections, "/about/": aboutSections };
}
