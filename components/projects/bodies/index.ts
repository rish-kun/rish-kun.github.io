/**
 * The words and the exhibits of each project page, keyed by slug and then
 * by section id. The sections themselves (ids, titles, which ones share a
 * row) are listed in ../extras.ts; the page fails to build if a section
 * there has no row here.
 *
 * A project that isn't listed still gets a complete page from
 * content/projects.ts: its summary, its `details`, and its numbers as
 * receipts.
 */
import type { ComponentType } from "react";
import type { Project } from "@/content/projects";
import * as claudeTracker from "./claude-tracker";
import * as semanticCache from "./semantic-cache";
import { admin, dealproof, fest, harness, hushnote, openlane } from "./others";

export type Part = ComponentType<{ project: Project }>;

export interface RowBody {
  /** What I say, on paper. */
  Prose: Part;
  /** What backs it, on the pane: one or more exhibits from ../exhibits.tsx. */
  Pane?: Part;
  /** Don't pin the exhibits while reading. For a pane taller than a screen. */
  staticPane?: boolean;
}

export interface ProjectBody {
  /** Flagships: the decision record under the lede. */
  Opening?: Part;
  /** Exhibits beside the title. */
  HeadPane?: Part;
  /** Section id → that section's prose and exhibits. */
  rows?: Record<string, RowBody>;
  /** Flagships: what sits beside the Numbers table (how to check them). */
  NumbersPane?: Part;
  /** Exhibits under the project card, beside Stack and Links. */
  EndPane?: Part;
}

export const bodies: Record<string, ProjectBody> = {
  "claude-tracker": claudeTracker,
  "semantic-cache": semanticCache,
  "bits-fest-backend": fest,
  "university-admin-systems": admin,
  "agent-harness": harness,
  hushnote,
  dealproof,
  openlane,
};
