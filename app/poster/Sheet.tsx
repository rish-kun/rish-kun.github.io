import type { Timeline } from "@/lib/timeline";
import { Defs, INK, Plate, WORLD, type Ink } from "./kit";
import Hero from "./spreads/Hero";
import Tracker from "./spreads/Tracker";
import Cache from "./spreads/Cache";
import Homes from "./spreads/Homes";
import Works from "./spreads/Works";
import Tide from "./spreads/Tide";
import Contact from "./spreads/Contact";

const { w: W, h: H } = WORLD;

// registration targets: printed once per ink, so they show how far each plate has drifted
const TARGETS: [number, number][] = [
  [W / 2, 70],
  [W / 2, H - 70],
  [70, H / 2],
  [W - 70, H / 2],
];
const target = ([x, y]: [number, number]) => `M${x - 34} ${y}h68M${x} ${y - 34}v68M${x + 18} ${y}a18 18 0 1 0 -36 0a18 18 0 1 0 36 0`;

const crop = [
  [70, 70, 1, 1],
  [W - 70, 70, -1, 1],
  [70, H - 70, 1, -1],
  [W - 70, H - 70, -1, -1],
]
  .map(([x, y, sx, sy]) => `M${x - 56 * sx} ${y}h${30 * sx}M${x} ${y - 56 * sy}v${30 * sy}`)
  .join("");

// colour bar: each ink solid, then every overprint, then tint steps
const BAR: Ink[][] = [["y"], ["p"], ["t"], ["y", "p"], ["p", "t"], ["y", "t"], ["y", "p", "t"]];
const BX = 3160;
const BY = H - 96;

function Margins() {
  return (
    <div className="mg">
      {(["y", "p", "t"] as Ink[]).map((ink) => (
        <Plate key={ink} ink={ink} w={W} h={H}>
          {TARGETS.map((t, i) => (
            <path key={i} className="ln" strokeWidth="3" d={target(t)} />
          ))}
          {BAR.map((inks, i) => (inks.includes(ink) ? <rect key={i} x={BX + i * 62} y={BY} width="56" height="40" /> : null))}
          {[12, 25, 40, 60].map((d, i) => (
            <rect key={d} x={BX + 460 + i * 62 + (ink === "p" ? 260 : ink === "t" ? 520 : 0)} y={BY} width="56" height="40" fill={`url(#ht-${ink}-${d})`} />
          ))}
          {ink === "t" && (
            <>
              <path className="ln" strokeWidth="3" d={crop} />
              <path
                className="ln"
                strokeWidth="2.5"
                strokeDasharray="4 12"
                d={`M2490 150V3180M150 1690H2430M2550 1690H${W - 150}M150 3190H${W - 150}M4210 3250V${H - 150}M1290 1750V3130`}
              />
            </>
          )}
        </Plate>
      ))}
      <p className="mg-t" style={{ left: 150, top: 58 }}>
        Rishit Verma · portfolio · sheet 1 of 1 · 3 inks: fluorescent pink, teal, sunflower · drawn in code
      </p>
      <p className="mg-t" style={{ left: W - 1150, top: 58, width: 1000, textAlign: "right" }}>
        <span lang="ja">東京</span> ⇄ <span lang="hi" className="deva">पिलानी</span> · pan, pinch, zoom · the fine print is real
      </p>
      <p className="mg-t" style={{ left: 150, top: H - 92 }}>
        Colour bar: every ink on its own, then every overprint. The dark blue you read this in is pink over teal.
      </p>
      <i className="mg-sw" style={{ left: BX + 3 * 62 - 6, top: BY - 26, color: INK.k }} />
    </div>
  );
}

export default function Sheet({ timeline, reduced }: { timeline: Timeline; reduced: boolean }) {
  return (
    <div className="rs-sheet" style={{ width: W, height: H }}>
      <Defs />
      <Margins />
      <Hero />
      <Tracker />
      <Homes />
      <Works />
      <Cache reduced={reduced} />
      <Tide timeline={timeline} />
      <Contact />
    </div>
  );
}
