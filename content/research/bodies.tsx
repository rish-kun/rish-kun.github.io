/**
 * Slug → body. The text of an entry lives in
 * content/research/<slug>/body.tsx, written with the components in
 * components/research; register it here. Only the entry route imports this
 * file, so bodies never reach Home, the sidebar or the ⌘K index.
 */
import type { ComponentType, ReactNode } from "react";
import EvaluatingSemanticCaching, { properties as evaluatingSemanticCachingProps } from "./evaluating-semantic-caching/body";
import SelfEvolvingAgentHarness, { properties as selfEvolvingAgentHarnessProps } from "./self-evolving-agent-harness/body";

/** One cell of the strip under the entry title. Up to four. */
export interface EntryProperty {
  label: string;
  value: ReactNode;
}

export interface EntryBody {
  Body: ComponentType;
  properties?: EntryProperty[];
}

export const bodies: Record<string, EntryBody> = {
  "evaluating-semantic-caching": { Body: EvaluatingSemanticCaching, properties: evaluatingSemanticCachingProps },
  "self-evolving-agent-harness": { Body: SelfEvolvingAgentHarness, properties: selfEvolvingAgentHarnessProps },
};
