import { projects, projectHref } from "@/content/projects";
import { research } from "@/content/research";
import { researchHref } from "@/content/research";
import { site } from "@/content/site";
import {
  APPENDIX,
  CHAPTER,
  aboutSections,
  knownSections,
  numbered,
  pageAddresses,
  projectNo,
  researchByNo,
  researchNo,
  type NumberedSection,
} from "./handbook";

/** One line of the contents: a chapter, a section under it, or an appendix. */
export interface ContentsItem {
  /** "1", "1.2", "A". */
  no: string;
  label: string;
  href: string;
  /** Printed at the end of the dotted leader, where a book has a page number. */
  tail?: string;
  /** Always listed under its chapter. Unpinned children show only inside that chapter. */
  pinned?: boolean;
  children?: ContentsItem[];
}

export interface Contents {
  chapters: ContentsItem[];
  appendices: ContentsItem[];
  /** Path → number and title, for the running head. */
  pages: Record<string, { no: string; title: string }>;
  /** Path → its numbered sections, where they are known at build time. */
  sections: Record<string, NumberedSection[]>;
}

/** How many research entries the contents list before the chapter page is the way in. */
const RESEARCH_IN_CONTENTS = 5;

/**
 * The table of contents, built from the content files. It is the whole
 * information architecture: the sidebar, the mobile drawer and the
 * running head all read it.
 */
export function buildContents(): Contents {
  const experience = numbered(CHAPTER.about.no, aboutSections).find((s) => s.id === "experience");

  const chapters: ContentsItem[] = [
    { ...pick(CHAPTER.home) },
    {
      ...pick(CHAPTER.projects),
      tail: String(projects.length),
      children: projects.map((p) => ({
        no: projectNo(p.slug)!,
        label: p.name,
        href: projectHref(p.slug),
        pinned: !!p.pinned,
      })),
    },
    {
      ...pick(CHAPTER.research),
      tail: research.length ? String(research.length) : undefined,
      children: researchByNo.map((e, i) => ({
        no: researchNo(e.slug)!,
        label: e.navTitle ?? e.title,
        href: researchHref(e.slug),
        pinned: i >= researchByNo.length - RESEARCH_IN_CONTENTS,
      })),
    },
    { ...pick(CHAPTER.now) },
    {
      ...pick(CHAPTER.about),
      children: experience
        ? [{ no: experience.no, label: experience.title, href: `${CHAPTER.about.href}#${experience.id}`, pinned: true }]
        : [],
    },
  ];

  const appendices: ContentsItem[] = [
    { ...pick(APPENDIX.glossary) },
    { ...pick(APPENDIX.numbers) },
    { no: "C", label: "Résumé", href: site.resume, tail: "PDF" },
  ];

  return { chapters, appendices, pages: pageAddresses(), sections: knownSections() };
}

function pick(c: { no: string; title: string; href: string }): ContentsItem {
  return { no: c.no, label: c.title, href: c.href };
}
