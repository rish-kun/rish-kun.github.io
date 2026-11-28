/**
 * Glossary (Appendix A). A term defined here can be marked in the text with
 * <Term id="…">, which prints the definition in the margin beside the line,
 * and it is listed on /glossary/ and findable in ⌘K.
 *
 * Same rule as numbers: a definition says only what a source says. `from`
 * records where the wording comes from. See CONTENT.md.
 */
export interface GlossaryTerm {
  /** Anchor on /glossary/ and the id passed to <Term>. */
  id: string;
  term: string;
  definition: string;
  /** Where the definition comes from. */
  from: string;
  /** Extra words to match in ⌘K. */
  keywords?: string;
}

export const glossary: GlossaryTerm[] = [
  {
    id: "costaan",
    term: "CoSTAAn",
    definition:
      "A member of CoSTAA, the Committee of Students for Academic Activities. It is the apex governing body of APOGEE, BITS Pilani’s technical fest.",
    from: "Resume · CoSTAAn, Dept. of Visual Media",
    keywords: "costaa committee",
  },
  {
    id: "apogee",
    term: "APOGEE",
    definition: "BITS Pilani’s technical fest. APOGEE ’27 is its 45th edition.",
    from: "Resume · CoSTAAn, Dept. of Visual Media",
    keywords: "fest technical",
  },
  {
    id: "oasis",
    term: "Oasis",
    definition: "BITS Pilani’s cultural fest. The fest backend I built served both Oasis and APOGEE.",
    from: "Resume · Production Backend for BITS Festivals",
    keywords: "fest cultural",
  },
  {
    id: "dvm",
    term: "Dept. of Visual Media",
    definition: "The student department behind the websites, portals and media for BITS Pilani’s fests.",
    from: "Resume · Fest backends, Dept. of Visual Media",
    keywords: "dvm department",
  },
  {
    id: "crore",
    term: "Cr",
    definition: "Crore: ten million. ₹2 Cr is ₹20 million.",
    from: "General usage (Indian numbering)",
    keywords: "crore rupees million",
  },
  {
    id: "hard-negative",
    term: "Hard negative",
    definition:
      "A prompt that shares the seed’s vocabulary but needs a different answer, like “sort a list in Python” against “sort a list in C++”.",
    from: "Research · Evaluating semantic caching, “The dataset”",
    keywords: "eval dataset negative",
  },
  {
    id: "false-hit",
    term: "False hit",
    definition: "A semantic cache hit on a prompt that needed a different answer.",
    from: "Research · Evaluating semantic caching, notes",
    keywords: "eval cache wrong answer",
  },
  {
    id: "receipt",
    term: "Receipt",
    definition:
      "A marked number in this handbook. Its source is printed in the margin beside it, and Appendix B lists every one.",
    from: "This handbook",
    keywords: "source number margin fact",
  },
  {
    id: "paraphrase-recall",
    term: "Paraphrase recall",
    definition:
      "The share of the paraphrases in a split that the cache answers as semantic hits. 4 of the 30 held-out paraphrases is 0.133.",
    from: "Research · Evaluating semantic caching, “Results”",
    keywords: "eval recall paraphrase semantic hit",
  },
  {
    id: "held-out",
    term: "Held-out split",
    definition:
      "The 10 clusters kept out of calibration. They are replayed only after each model’s threshold is frozen.",
    from: "Research · Evaluating semantic caching, “Method”",
    keywords: "eval split calibration threshold",
  },
];

export const getTerm = (id: string) => glossary.find((t) => t.id === id);
export const termHref = (id: string) => `/glossary/#${id}`;
