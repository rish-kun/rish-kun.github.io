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
  AdminOverview,
  DealProofHow,
  DealProofOverview,
  FestHow,
  FestOverview,
  HarnessHow,
  HarnessOverview,
  HushnoteHow,
  HushnoteOverview,
  OpenlaneOverview,
} from "./others";

export interface ProjectBody {
  Overview?: ComponentType;
  How?: ComponentType;
}

export const bodies: Record<string, ProjectBody> = {
  "claude-tracker": claudeTracker,
  "semantic-cache": semanticCache,
  "bits-fest-backend": { Overview: FestOverview, How: FestHow },
  "university-admin-systems": { Overview: AdminOverview, How: AdminHow },
  "agent-harness": { Overview: HarnessOverview, How: HarnessHow },
  hushnote: { Overview: HushnoteOverview, How: HushnoteHow },
  dealproof: { Overview: DealProofOverview, How: DealProofHow },
  openlane: { Overview: OpenlaneOverview },
};
