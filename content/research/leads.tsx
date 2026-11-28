/**
 * Slug → the one exhibit shown beside an entry on the research index: its
 * headline result, or for design notes its central design artefact. An
 * entry without one is listed with an empty pane. Kept apart from
 * bodies.tsx so the index does not load every entry's text.
 */
import type { ReactNode } from "react";
import { HeldOutExhibit } from "@/components/exhibits";
import { LoopExhibit } from "./self-evolving-agent-harness/exhibits";

export const leads: Record<string, { exhibit: ReactNode; label: string }> = {
  "evaluating-semantic-caching": { exhibit: <HeldOutExhibit />, label: "the held-out results" },
  "self-evolving-agent-harness": { exhibit: <LoopExhibit index />, label: "one iteration of the harness" },
};
