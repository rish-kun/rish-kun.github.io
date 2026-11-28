import type { ComponentType } from "react";
import { ClaudeTrackerStill } from "./ClaudeTrackerStill";
import { SemanticCacheStill } from "./SemanticCacheStill";

export { Still } from "./Still";
export { ClaudeTrackerStill, SemanticCacheStill };

/** Project slug → its still. A flagship without an entry here simply has no still. */
export const stills: Record<string, ComponentType> = {
  "claude-tracker": ClaudeTrackerStill,
  "semantic-cache": SemanticCacheStill,
};
