import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { Sheet } from "@/components/blueprint";
import { CachePipeline, ProjectCover, TrackerFlow } from "@/components/kit";
import { cachePipeline, trackerFlow } from "@/lib/kit/flagships";
import { lookOfProject } from "@/lib/kit/looks";
import { FIGURE_ID } from "./extras";

/**
 * The drawing a flagship page leads with, and the one line under it. The
 * line is the diagram's own name, or a sentence the page already carried
 * as that diagram's caption.
 */
const FLAGSHIP: Record<string, { drawing: ReactNode; caption: string }> = {
  "claude-tracker": { drawing: <TrackerFlow />, caption: `${trackerFlow.label}.` },
  "semantic-cache": {
    drawing: <CachePipeline />,
    caption: `${cachePipeline.label}. The REPL and the eval harness both drive this same class, so the measured path is the shipped path.`,
  },
};

/**
 * What a project page opens on, directly under its headline. A flagship
 * gets its system diagram as Fig. 1. Every other project gets the cover
 * drawing from its card at page width: a schematic of what the project
 * does, so it carries no number and no caption, and nothing is drawn that
 * the page text doesn't say.
 */
export function LeadFigure({ project: p }: { project: Project }) {
  const look = lookOfProject(p.slug);
  const flagship = FLAGSHIP[p.slug];
  if (flagship) {
    return (
      <Sheet id={FIGURE_ID} className="pj-lead" hue={look.hue} no="Fig. 1" caption={flagship.caption}>
        {flagship.drawing}
      </Sheet>
    );
  }
  return (
    <Sheet id={FIGURE_ID} className="pj-lead pj-lead-cover" hue={look.hue} plain>
      <ProjectCover slug={p.slug} label />
    </Sheet>
  );
}
