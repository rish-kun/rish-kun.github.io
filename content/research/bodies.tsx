/**
 * Slug → body. The text of an entry lives in
 * content/research/<slug>/body.tsx, written with the components in
 * components/research; register it here. Only the entry route imports this
 * file, so bodies never reach Home, the sidebar or the ⌘K index.
 */
import type { ComponentType, ReactNode } from "react";
import type { IconName } from "@/components/ui/Icon";
import EvaluatingSemanticCaching, { properties as evaluatingSemanticCachingProps } from "./evaluating-semantic-caching/body";
import EvaluatingSemanticCachingCover from "./evaluating-semantic-caching/cover";
import SelfEvolvingAgentHarness, { properties as selfEvolvingAgentHarnessProps } from "./self-evolving-agent-harness/body";
import SelfEvolvingAgentHarnessCover from "./self-evolving-agent-harness/cover";

/**
 * One row of the properties block under the entry title, after Type,
 * Status, Year and Project (those four come from meta.ts). Only facts the
 * entry's sources state.
 */
export interface EntryProperty {
  label: string;
  value: ReactNode;
  /** Small glyph before the label. */
  icon?: IconName;
}

export interface EntryBody {
  Body: ComponentType;
  properties?: EntryProperty[];
  /**
   * The band at the top of the page, drawn from the entry's own data.ts.
   * Leave it out and the entry gets its icon on a dotted field in its hue.
   */
  Cover?: ComponentType;
  /** Ids from `sections` in meta.ts, linked as buttons beside the abstract. Two at most. */
  jump?: string[];
}

export const bodies: Record<string, EntryBody> = {
  "evaluating-semantic-caching": {
    Body: EvaluatingSemanticCaching,
    properties: evaluatingSemanticCachingProps,
    Cover: EvaluatingSemanticCachingCover,
    jump: ["results", "reproduce"],
  },
  "self-evolving-agent-harness": {
    Body: SelfEvolvingAgentHarness,
    properties: selfEvolvingAgentHarnessProps,
    Cover: SelfEvolvingAgentHarnessCover,
  },
};
