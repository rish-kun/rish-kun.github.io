/**
 * Slug → body. The text of an entry lives in
 * content/research/<slug>/body.tsx, written with the components in
 * components/research; register it here. Only the entry route imports this
 * file, so bodies never reach Home, the sidebar or the ⌘K index.
 */
import type { ComponentType, ReactNode } from "react";
import EvaluatingSemanticCaching, {
  Lead as EvaluatingSemanticCachingLead,
  jump as evaluatingSemanticCachingJump,
  properties as evaluatingSemanticCachingProps,
} from "./evaluating-semantic-caching/body";
import SelfEvolvingAgentHarness, { properties as selfEvolvingAgentHarnessProps } from "./self-evolving-agent-harness/body";

/** One cell of the strip under the entry title. Up to four. */
export interface EntryProperty {
  label: string;
  value: ReactNode;
}

export interface EntryBody {
  Body: ComponentType;
  properties?: EntryProperty[];
  /** The result in one block, shown under the abstract before the text starts. Usually a <Checks>. */
  Lead?: ComponentType;
  /** Section ids from meta.ts linked under the abstract, so a reader can go straight to them. Two at most. */
  jump?: string[];
}

export const bodies: Record<string, EntryBody> = {
  "evaluating-semantic-caching": {
    Body: EvaluatingSemanticCaching,
    properties: evaluatingSemanticCachingProps,
    Lead: EvaluatingSemanticCachingLead,
    jump: evaluatingSemanticCachingJump,
  },
  "self-evolving-agent-harness": { Body: SelfEvolvingAgentHarness, properties: selfEvolvingAgentHarnessProps },
};
