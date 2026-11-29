import type { ResearchStatus, ResearchType } from "./schema";

/** What each label means. Not rendered since the round-10 copy pass; kept for the content API. */
export const typeMeaning: Record<ResearchType, string> = {
  study: "A question, a method, and measured results.",
  experiment: "One run or comparison, written up with its setup.",
  notes: "Design or reading notes. No results are claimed.",
  paper: "A finished write-up in paper form.",
};

export const statusMeaning: Record<ResearchStatus, string> = {
  "in-progress": "The work is still running. Numbers and conclusions can change.",
  "working-notes": "Written while building. It describes a design, not results.",
  published: "Finished. I don’t expect the conclusions to change.",
  archived: "Kept for the record and no longer maintained.",
};
