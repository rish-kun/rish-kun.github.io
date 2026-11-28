/**
 * Slug → body. The text of an entry lives in
 * content/research/<slug>/body.tsx, written with the components in
 * components/research; register it here. Only the entry route imports this
 * file, so bodies never reach Home, the sidebar or the ⌘K index.
 */
import type { ComponentType, ReactNode } from "react";
import type { Source } from "@/components/research";
import EvaluatingSemanticCaching, * as evaluatingSemanticCaching from "./evaluating-semantic-caching/body";
import SelfEvolvingAgentHarness, * as selfEvolvingAgentHarness from "./self-evolving-agent-harness/body";

/** One line of the card beside the entry title. Up to four. */
export interface EntryProperty {
  label: string;
  value: ReactNode;
}

/** What is printed under that card: where the entry's facts come from, or why there is no link. */
export interface EntryCard {
  source?: ReactNode;
  footnote?: ReactNode;
}

export interface EntryBody {
  /** The rows of the entry, one per section that has an exhibit. */
  Body: ComponentType;
  /** The numbered notes: the array the body's <NoteRef>s read from. Listed again in the last row. */
  notes: ReactNode[];
  /** Every source the entry rests on. Shown as the last exhibit; `Cite` points at them by number. */
  sources: Source[];
  /** A plain line under the sources, e.g. why there is no link. */
  sourcesNote?: ReactNode;
  properties?: EntryProperty[];
  card?: EntryCard;
  /** Something to read before the first section, shown under the abstract. */
  intro?: ReactNode;
  /** Ids of sections that get a link beside the abstract. */
  jump?: string[];
}

export const bodies: Record<string, EntryBody> = {
  "evaluating-semantic-caching": {
    Body: EvaluatingSemanticCaching,
    notes: evaluatingSemanticCaching.notes,
    sources: evaluatingSemanticCaching.sources,
    properties: evaluatingSemanticCaching.properties,
    card: evaluatingSemanticCaching.card,
    jump: evaluatingSemanticCaching.jump,
  },
  "self-evolving-agent-harness": {
    Body: SelfEvolvingAgentHarness,
    notes: selfEvolvingAgentHarness.notes,
    sources: selfEvolvingAgentHarness.sources,
    intro: selfEvolvingAgentHarness.intro,
    properties: selfEvolvingAgentHarness.properties,
    card: selfEvolvingAgentHarness.card,
  },
};
