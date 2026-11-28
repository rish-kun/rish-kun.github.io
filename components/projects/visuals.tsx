import type { ComponentType } from "react";
import { ClaudeTrackerDiagram } from "./diagrams/ClaudeTrackerDiagram";
import { SemanticCacheDiagram } from "./diagrams/SemanticCacheDiagram";
import { ClaudeTrackerSpecimen } from "./specimens/ClaudeTrackerSpecimen";
import { DealProofSpecimen } from "./specimens/DealProofSpecimen";
import { SemanticCacheSpecimen } from "./specimens/SemanticCacheSpecimen";

/**
 * Hand-made pictures for a project page, by slug. `specimen` is a recreated
 * piece of the interface shown under the header; `diagram` opens "How it
 * works". A project without an entry here simply has neither.
 */
export const projectVisuals: Record<string, { specimen?: ComponentType; diagram?: ComponentType }> = {
  "claude-tracker": { specimen: ClaudeTrackerSpecimen, diagram: ClaudeTrackerDiagram },
  "semantic-cache": { specimen: SemanticCacheSpecimen, diagram: SemanticCacheDiagram },
  dealproof: { specimen: DealProofSpecimen },
};
