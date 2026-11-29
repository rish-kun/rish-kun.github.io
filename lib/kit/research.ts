/**
 * Data the research covers draw from. The sweep comes straight from the
 * study's own data file. The harness loop is the step names of Fig. 1 in
 * content/research/self-evolving-agent-harness/body.tsx (a design, with no
 * numbers); keep the two in step. The sweep cover is also its entry's Fig. 1.
 */
import { research, type ResearchEntry } from "@/content/research";
import { split, sweep } from "@/content/research/evaluating-semantic-caching/data";
import { lookOfResearch } from "./looks";

export const cacheSweep = {
  series: sweep,
  /** Paraphrases on the calibration side: the most a series can recover. */
  yMax: split.calibration.paraphrases,
};

export const harnessLoop = {
  what: "One iteration of the harness",
  steps: ["Read", "Propose", "Run", "Gate"],
  outcomes: [
    { label: "Keep", kept: true },
    { label: "Drop", kept: false },
  ],
};

/** One sheet per research entry, one line per section: the Research index cover. */
export function shelfSheets(entries: ResearchEntry[] = research) {
  return entries.map((e) => ({
    title: e.navTitle ?? e.title,
    ...lookOfResearch(e.slug),
    sections: (e.sections ?? []).map((s) => s.title),
  }));
}
