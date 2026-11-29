/**
 * Slug → body. The text of an entry lives in
 * content/research/<slug>/body.tsx, written with the components in
 * components/research; register it here. Only the entry route imports this
 * file, so bodies never reach Home, the sidebar or the ⌘K index.
 */
import type { ComponentType, ReactNode } from "react";
import EvaluatingSemanticCaching, {
  lead as evaluatingSemanticCachingLead,
  properties as evaluatingSemanticCachingProps,
} from "./evaluating-semantic-caching/body";
import SelfEvolvingAgentHarness, {
  lead as selfEvolvingAgentHarnessLead,
  properties as selfEvolvingAgentHarnessProps,
} from "./self-evolving-agent-harness/body";

/** One cell of the strip under the entry title. Up to four. */
export interface EntryProperty {
  label: string;
  value: ReactNode;
}

/**
 * The figure an entry leads with, under its title: the entry's cover
 * drawing on a sheet, as Fig. 1. Figures in the body count on from 2.
 */
export interface EntryLead {
  /** One line: what the drawing shows. */
  caption: ReactNode;
}

export interface EntryBody {
  Body: ComponentType;
  properties?: EntryProperty[];
  lead?: EntryLead;
}

export const bodies: Record<string, EntryBody> = {
  "evaluating-semantic-caching": {
    Body: EvaluatingSemanticCaching,
    properties: evaluatingSemanticCachingProps,
    lead: evaluatingSemanticCachingLead,
  },
  "self-evolving-agent-harness": {
    Body: SelfEvolvingAgentHarness,
    properties: selfEvolvingAgentHarnessProps,
    lead: selfEvolvingAgentHarnessLead,
  },
};
