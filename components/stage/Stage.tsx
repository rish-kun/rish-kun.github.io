import { Wrap } from "@/components/ui";
import { Cities } from "@/components/site/Cities";
import { Horizon } from "@/components/site/Horizon";
import { CacheCard } from "./CacheCard";
import { CommitsCard } from "./CommitsCard";
import { LedgerCard } from "./LedgerCard";
import { TrackerCard } from "./TrackerCard";

/**
 * The stage under the home hero: the horizon scene, drawn in CSS (a line of
 * light, warm at the Pilani end and cool at the Tokyo end, with stippled
 * ripples on the ground below it), holding recreated interfaces from my
 * projects. Every card links to its project.
 */
export function Stage() {
  return (
    <Wrap className="stage-wrap">
      <div className="stage">
        <div className="stage-art" aria-hidden="true">
          <div className="stage-ripples" />
          <div className="stage-glow" />
          <Horizon draw className="stage-line" />
        </div>
        <Cities notes className="stage-cities" />
        <div className="stage-grid">
          <TrackerCard />
          <CacheCard />
          <CommitsCard />
          <LedgerCard />
        </div>
      </div>
    </Wrap>
  );
}
