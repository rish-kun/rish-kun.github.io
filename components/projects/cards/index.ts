/**
 * Recreated interfaces, keyed by project slug. A project listed here gets a
 * stage under its header on the detail page (and, if it is a flagship, on the
 * projects index). To add one: build a card in this folder with its `points`,
 * then register both here.
 */
import type { ComponentType } from "react";
import { LedgerCard, ledgerPoints } from "./LedgerCard";
import { LookupCard, lookupPoints } from "./LookupCard";
import { NotebookCard, notebookPoints } from "./NotebookCard";
import { TrackerCard, trackerPoints } from "./TrackerCard";

export type ProjectCard = {
  Card: ComponentType<{ annotate?: boolean }>;
  points: readonly string[];
  /** rich — printed under the stage. Says what is real and what is sample data. */
  caption: string;
};

export const projectCards: Record<string, ProjectCard> = {
  "claude-tracker": {
    Card: TrackerCard,
    points: trackerPoints,
    caption:
      "The team usage view, recreated. Names and numbers are sample data, not real usage; the live dashboard is linked above.",
  },
  "semantic-cache": {
    Card: LookupCard,
    points: lookupPoints,
    caption:
      "A session with the cache, recreated. The REPL lines and the 10.9 ms scan are from the repository README; the two similarity scores are sample values.",
  },
  dealproof: {
    Card: LedgerCard,
    points: ledgerPoints,
    caption:
      "A screening case, recreated. The statuses and rules are the product’s own; the company and its claims are sample data.",
  },
  hushnote: {
    Card: NotebookCard,
    points: notebookPoints,
    caption: "The meeting workspace on its Summary tab, recreated. The meeting is sample data.",
  },
};
