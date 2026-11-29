/**
 * Long-form write-ups per project. A project listed here gets its own
 * "What it is" and "How it works"; one that isn't falls back to the
 * summary and `details` in content/projects.ts.
 */
import type { ComponentType } from "react";
import * as claudeTracker from "./claude-tracker";
import * as semanticCache from "./semantic-cache";
import {
  AdminHow,
  DealProofHow,
  DealProofOverview,
  FestHow,
  HarnessHow,
  HarnessOverview,
  HushnoteHow,
  HushnoteOverview,
  OpenlaneOverview,
} from "./others";

export interface ProjectBody {
  Overview?: ComponentType;
  /** The diagram that leads "How it works" (the two flagships). */
  Diagram?: ComponentType;
  How?: ComponentType;
  /** "How it works" opens with a panel, which brings its own edge, so the heading above it has no rule. */
  panelFirst?: boolean;
}

export const bodies: Record<string, ProjectBody> = {
  "claude-tracker": claudeTracker,
  "semantic-cache": semanticCache,
  // No "What it is": the headline and lede already say it.
  "bits-fest-backend": { How: FestHow, panelFirst: true },
  "university-admin-systems": { How: AdminHow, panelFirst: true },
  "agent-harness": { Overview: HarnessOverview, How: HarnessHow },
  hushnote: { Overview: HushnoteOverview, How: HushnoteHow },
  dealproof: { Overview: DealProofOverview, How: DealProofHow },
  openlane: { Overview: OpenlaneOverview },
};
