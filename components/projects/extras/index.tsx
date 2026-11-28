import type { ComponentType } from "react";
import { ClaudeTrackerExtras } from "./ClaudeTracker";
import { DealProofExtras } from "./DealProof";
import { SemanticCacheExtras } from "./SemanticCache";

/**
 * Project slug → the extra sections on its detail page (a path diagram,
 * measured tables, an interface card). A project without an entry here gets
 * the standard page.
 */
export const extras: Record<string, ComponentType> = {
  "claude-tracker": ClaudeTrackerExtras,
  "semantic-cache": SemanticCacheExtras,
  dealproof: DealProofExtras,
};
