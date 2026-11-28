import { SweepCover } from "@/components/research/Covers";
import { lookOfResearch } from "@/content/wiki";
import meta from "./meta";
import { split, sweep } from "./data";

/** This entry's cover: its own calibration sweep, from data.ts. Figure 3 is the same data with axes. */
export default function Cover() {
  return (
    <SweepCover
      hue={lookOfResearch(meta.slug).hue}
      series={sweep}
      yMax={split.calibration.paraphrases}
      figure="figure-3"
    />
  );
}
