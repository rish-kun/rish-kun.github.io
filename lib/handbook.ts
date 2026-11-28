import { projects, projectHref } from "@/content/projects";
import { research, researchHref } from "@/content/research";

/**
 * The handbook's numbering. The site is set as one numbered manual:
 * chapters (0–4), decimal sections (1.2, 2.1.4) and lettered appendices.
 * Every number is derived here from the order of the content files, so
 * nothing in `content/` carries a number and adding a project or an entry
 * is still a one-file change. URLs stay slug-based: a number is an address
 * for readers and for ⌘K, never a link target.
 */

export interface Section {
  /** The heading's id on the page. */
  id: string;
  title: string;
}

export interface NumberedSection extends Section {
  /** "0.2", "2.1.4". */
  no: string;
}

export const CHAPTER = {
  home: { no: "0", title: "Start here", href: "/" },
  projects: { no: "1", title: "Projects", href: "/projects/" },
  research: { no: "2", title: "Research", href: "/research/" },
  now: { no: "3", title: "Now", href: "/now/" },
  about: { no: "4", title: "About", href: "/about/" },
} as const;

export const APPENDIX = {
  glossary: { no: "A", title: "Glossary", href: "/glossary/" },
  numbers: { no: "B", title: "Index of numbers", href: "/numbers/" },
} as const;

/** Sections of the pages the foundation owns. Ids must match the headings on the page. */
export const homeSections: Section[] = [
  { id: "work", title: "Selected work" },
  { id: "now", title: "Now" },
  ...(research.length ? [{ id: "research", title: "Latest research" }] : []),
  { id: "experience", title: "Experience" },
  { id: "handbook", title: "The rest of the handbook" },
  { id: "contact", title: "Contact" },
];

export const nowSections: Section[] = [
  { id: "now", title: "Right now" },
  { id: "log", title: "Log" },
  { id: "activity", title: "Commit timeline" },
];

export const aboutSections: Section[] = [
  { id: "working-on", title: "What I’m working on" },
  { id: "how-i-work", title: "How I work" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "education", title: "Education" },
  { id: "resume", title: "Résumé" },
  { id: "background", title: "Background" },
  { id: "contact", title: "Contact" },
];

export const numbered = (no: string, sections: Section[]): NumberedSection[] =>
  sections.map((s, i) => ({ ...s, no: `${no}.${i + 1}` }));

/** "1.2" for the second project in content/projects.ts. */
export function projectNo(slug: string): string | undefined {
  const i = projects.findIndex((p) => p.slug === slug);
  return i < 0 ? undefined : `${CHAPTER.projects.no}.${i + 1}`;
}

/*
 * Research entries are numbered oldest first, the way a report series is,
 * so a new entry takes the next number and the existing ones keep theirs
 * (the index still lists newest first). Entries from the same year keep
 * the order of the registry in content/research/index.ts.
 */
const researchOldestFirst = [...research].sort((a, b) =>
  (a.date ?? `${a.year}-00-00`).localeCompare(b.date ?? `${b.year}-00-00`),
);

/** "2.1" for the first research entry. */
export function researchNo(slug: string): string | undefined {
  const i = researchOldestFirst.findIndex((e) => e.slug === slug);
  return i < 0 ? undefined : `${CHAPTER.research.no}.${i + 1}`;
}

/** Research entries in number order. */
export const researchByNo = researchOldestFirst;

/** Sections of a research entry, as numbered on its page (the body's H2s, then Notes and Sources). */
export function researchSections(slug: string): NumberedSection[] {
  const entry = research.find((e) => e.slug === slug);
  const no = researchNo(slug);
  if (!entry || !no) return [];
  return numbered(no, [...(entry.sections ?? []), { id: "notes", title: "Notes" }, { id: "sources", title: "Sources" }]);
}

/** Path (with trailing slash) → number and title, for the running head and the contents. */
export function pageAddresses(): Record<string, { no: string; title: string }> {
  const out: Record<string, { no: string; title: string }> = {};
  for (const c of Object.values(CHAPTER)) out[c.href] = { no: c.no, title: c.title };
  for (const a of Object.values(APPENDIX)) out[a.href] = { no: a.no, title: a.title };
  for (const p of projects) out[projectHref(p.slug)] = { no: projectNo(p.slug)!, title: p.name };
  for (const e of research) out[researchHref(e.slug)] = { no: researchNo(e.slug)!, title: e.navTitle ?? e.title };
  return out;
}

/** Sections known at build time, by path. Project pages are read from the page itself. */
export function knownSections(): Record<string, NumberedSection[]> {
  const out: Record<string, NumberedSection[]> = {
    [CHAPTER.home.href]: numbered(CHAPTER.home.no, homeSections),
    [CHAPTER.now.href]: numbered(CHAPTER.now.no, nowSections),
    [CHAPTER.about.href]: numbered(CHAPTER.about.no, aboutSections),
  };
  for (const e of research) out[researchHref(e.slug)] = researchSections(e.slug);
  return out;
}

/**
 * The address of any internal href the site links to: "/projects/semantic-cache/"
 * → "1.2", "/about/#experience" → "4.3". Undefined when the target has no number.
 */
export function addressOf(href: string): string | undefined {
  if (!href.startsWith("/")) return undefined;
  const [path, hash] = href.split("#");
  const page = pageAddresses()[path];
  if (!page) return undefined;
  if (!hash) return page.no;
  return knownSections()[path]?.find((s) => s.id === hash)?.no;
}
