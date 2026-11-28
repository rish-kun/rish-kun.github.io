import type { Metadata } from "next";
import { experience } from "@/content/experience";
import { glossary } from "@/content/glossary";
import { projects } from "@/content/projects";
import { research } from "@/content/research";
import { APPENDIX, CHAPTER } from "@/lib/handbook";
import { Nearest, type ContentsLine } from "@/components/not-found/Nearest";
import { Page } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn’t in the handbook. Search it, or start from the contents.",
  robots: { index: false, follow: true },
};

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The handbook's contents, the same lines Home prints under "The rest of the handbook". */
const contents: ContentsLine[] = [
  { ...line(CHAPTER.home), tail: "Home", sub: "Who I am, what I’m building now, and where to begin." },
  {
    ...line(CHAPTER.projects),
    tail: plural(projects.length, "project"),
    sub: "What I’m building now, and the systems I’ve shipped.",
  },
  {
    ...line(CHAPTER.research),
    tail: plural(research.length, "entry", "entries"),
    sub: "Studies and working notes on the systems I’m building.",
  },
  {
    ...line(CHAPTER.now),
    tail: "Log and commit timeline",
    sub: "What I’m working on at the moment, then a dated record of what came before.",
  },
  {
    ...line(CHAPTER.about),
    tail: plural(experience.length, "role"),
    sub: "What I work on, how I work, where I’ve worked, the tools I use, and my résumé.",
  },
  { ...line(APPENDIX.glossary), tail: plural(glossary.length, "term"), sub: "Every term the margins define, in one list." },
  {
    ...line(APPENDIX.numbers),
    tail: "Every receipt",
    sub: "Every marked number in the handbook, with its source and the section it appears in.",
  },
];

function line(c: { no: string; title: string; href: string }): ContentsLine {
  return { no: c.no, title: c.title, href: c.href };
}

export default function NotFound() {
  return (
    <Page>
      <Nearest contents={contents} />
    </Page>
  );
}
