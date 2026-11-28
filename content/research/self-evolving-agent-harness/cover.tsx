import { LoopCover } from "@/components/research/Covers";
import { lookOfResearch } from "@/content/wiki";
import meta from "./meta";
import { iteration, outcomes } from "./data";

/** This entry's cover: one iteration of the harness, from data.ts. Figure 1 is the same loop with its captions. */
export default function Cover() {
  return (
    <LoopCover
      hue={lookOfResearch(meta.slug).hue}
      steps={iteration.map((s) => s.title)}
      outcomes={outcomes.map((o) => ({ label: o.short, kept: o.kept }))}
      what="One iteration of the harness"
      figure="figure-1"
    />
  );
}
