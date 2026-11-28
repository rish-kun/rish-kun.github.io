import type { Timeline } from "@/lib/timeline";
import { R, type Rect } from "../stops";
import { CacheArt, CacheNotes } from "./cache";
import { DesertArt, DesertNotes, HutArt, HutNotes, MarginNotes, PilaniArt, PilaniNotes } from "./pilani";
import { RangeArt, RangeNotes } from "./range";
import { TrackerArt, TrackerNotes } from "./tracker";

const b = (r: Rect) => `${r.x},${r.y},${r.w},${r.h}`;
const HUT = { x: 3300, y: 1240, w: 1400, h: 400 };

export default function Rest({ timeline, full }: { timeline: Timeline; full: boolean }) {
  return (
    <>
      <g data-b={b(R.range)}>
        <RangeArt timeline={timeline} full={full} />
      </g>
      <g data-b={b(R.pilani)}>
        <PilaniArt />
      </g>
      <g data-b={b(R.desert)}>
        <DesertArt />
      </g>
      <g data-b={b(HUT)}>
        <HutArt />
      </g>
      <g data-b={b(R.cache)}>
        <CacheArt />
      </g>
      <g data-b={b(R.tracker)}>
        <TrackerArt />
      </g>
    </>
  );
}

type NotesProps = { timeline: Timeline; full: boolean; setFull: (v: boolean) => void; onFocus: (r: Rect) => void };

export function RestNotes({ timeline, full, setFull, onFocus }: NotesProps) {
  return (
    <>
      <section data-b={b(R.tracker)} aria-label="claude-tracker">
        <TrackerNotes onFocus={onFocus} />
      </section>
      <section data-b={b(R.cache)} aria-label="semantic-cache">
        <CacheNotes onFocus={onFocus} />
      </section>
      <section data-b={b(R.range)} aria-label="Commit timeline">
        <RangeNotes timeline={timeline} full={full} setFull={setFull} onFocus={onFocus} />
      </section>
      <section data-b={b(HUT)} aria-label="hushnote">
        <HutNotes />
      </section>
      <section data-b={b(R.pilani)} aria-label="Pilani">
        <PilaniNotes onFocus={onFocus} />
      </section>
      <section data-b={b(R.desert)} aria-label="More projects">
        <DesertNotes onFocus={onFocus} />
      </section>
      <section data-b={b(R.margin)} aria-label="Contact">
        <MarginNotes />
      </section>
    </>
  );
}
