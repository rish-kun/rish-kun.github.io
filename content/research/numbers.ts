/**
 * Results worth finding by value in ⌘K ("Numbers" group). Add a list under
 * an entry's slug; `section` is the id of the H2 the number appears in.
 * Same rule as everywhere else: no source, no number.
 */
export interface ResearchNumber {
  value: string;
  label: string;
  section: string;
  /** Id of the table or figure that shows it ("table-2"). Search lands there; without it, on the section. */
  target?: string;
  source: string;
}

export const researchNumbers: Record<string, ResearchNumber[]> = {
  "evaluating-semantic-caching": [
    {
      value: "0 of 3",
      label: "local embedding models achieved zero held-out false hits and at least 20% paraphrase recall",
      section: "results",
      target: "table-2",
      source: "semantic-cache · README.md, “Embedding-model evidence”",
    },
    {
      value: "50 hard negatives",
      label: "in the 190-prompt eval dataset",
      section: "dataset",
      target: "figure-1",
      source: "semantic-cache · README.md, “The eval harness”",
    },
    {
      value: "0.133",
      label: "best held-out paraphrase recall (embeddinggemma, with 1 false hit)",
      section: "results",
      target: "table-2",
      source: "semantic-cache · README.md, “Embedding-model evidence”",
    },
    {
      value: "20%",
      label: "paraphrase recall bar, with zero held-out false hits",
      section: "question",
      source: "semantic-cache · README.md, “Embedding-model evidence”",
    },
    {
      value: "26.1 GiB/s",
      label: "NEON scan throughput at 100,000 × 768",
      section: "scan",
      target: "table-3",
      source: "semantic-cache · README.md, “SIMD vs scalar”",
    },
    {
      value: "+18.9%",
      label: "throughput gain from contiguous layout at 100,000 vectors",
      section: "scan",
      target: "table-4",
      source: "semantic-cache · README.md, “Why the layout is contiguous”",
    },
  ],
};
