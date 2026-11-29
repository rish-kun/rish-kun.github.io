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
} from "./others";

export interface ProjectBody {
  Overview?: ComponentType;
  How?: ComponentType;
}

export const bodies: Record<string, ProjectBody> = {
  "claude-tracker": claudeTracker,
  "semantic-cache": semanticCache,
  // No "What it is": the headline and lede already say it.
  "bits-fest-backend": { How: FestHow },
  "university-admin-systems": { How: AdminHow },
  "agent-harness": { Overview: HarnessOverview, How: HarnessHow },
  hushnote: { Overview: HushnoteOverview, How: HushnoteHow },
  dealproof: { Overview: DealProofOverview, How: DealProofHow },
  // Nothing to add to the header: its one public fact (579 commits in October 2026) is its Numbers row.
  openlane: {},
};
