/**
 * Data the research covers draw from. The sweep comes straight from the
 * study's own data file. The harness loop is copied verbatim from Figure 1
 * in content/research/self-evolving-agent-harness/body.tsx (a design, with
 * no numbers); keep the two in step.
 */
import { research, type ResearchEntry } from "@/content/research";
import { split, sweep } from "@/content/research/evaluating-semantic-caching/data";
import { lookOfResearch } from "./looks";

export const cacheSweep = {
  // The cover's labels are 100px wide on a phone; the full model id stays in its accessible name and in the figure.
  series: sweep.map((s) => (s.name === "qwen3-embedding:0.6b" ? { ...s, short: "Qwen3 0.6B" } : s)),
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
