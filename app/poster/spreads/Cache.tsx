import { route, type Pt } from "../art";
import { Chips, Head, Plate, R, Spread, at } from "../kit";

const { w: W, h: H } = R.cache;

const TY = 560; // trunk
const EY = 420; // express
const OY = 720; // origin (LLM) line
const TRUNK: Pt[] = [
  [600, TY],
  [2540, TY],
];
const EXPRESS: Pt[] = [
  [1120, TY],
  [1260, EY],
  [2400, EY],
  [2540, TY],
];
const ORIGIN: Pt[] = [
  [1900, TY],
  [2060, OY],
  [2380, OY],
  [2540, TY],
];
const LOOP = { x: 2320, y: 900, r: 86 };
const SPUR: Pt[] = [
  [LOOP.x - LOOP.r, LOOP.y],
  [1500, LOOP.y],
];

type St = { code: string; name: string; x: number; y: number; big?: boolean; below?: boolean; w?: number };
const STATIONS: St[] = [
  { code: "L01", name: "Prompt in", x: 600, y: TY, big: true, below: true },
  { code: "L02", name: "Normalize", x: 860, y: TY, below: true },
  { code: "L03", name: "Exact match", x: 1120, y: TY, big: true, below: true },
  { code: "V04", name: "Embed", x: 1380, y: TY, below: true },
  { code: "V05", name: "Flat scan", x: 1640, y: TY, big: true },
  { code: "V06", name: "Threshold", x: 1900, y: TY, big: true },
  { code: "O07", name: "LLM API", x: 2120, y: OY, below: true },
  { code: "O08", name: "Store", x: 2320, y: OY },
  { code: "L09", name: "Response", x: 2540, y: TY, big: true, below: true },
];

const SNAP = [
  { x: 2080, t: "temp file" },
  { x: 1880, t: "flush / sync" },
  { x: 1680, t: "atomic rename" },
];

const LOOP_ST = [
  { a: -90, t: "entry store" },
  { a: 0, t: "exact index" },
  { a: 90, t: "vector index" },
  { a: 180, t: "priority heap" },
];

// timetable bars: NEON vs scalar, to scale (2.99x)
const BAR = 196;

export default function Cache({ reduced }: { reduced: boolean }) {
  return (
    <Spread id="cache" label="semantic-cache">
      <Plate ink="y" w={W} h={H}>
        <path className="ln" d={route(ORIGIN, 40)} strokeWidth="24" />
        <rect x="1500" y="612" width="300" height="190" />
        {/* rolling stock */}
        {Array.from({ length: 15 }, (_, i) => (
          <rect key={i} x={1250 + i * 43} y="1150" width="39" height="56" />
        ))}
        <circle cx="2110" cy="1196" r="64" />
        <circle cx="2462" cy="1196" r="64" />
      </Plate>

      <Plate ink="p" w={W} h={H}>
        <path className="ln" d={route(EXPRESS, 40)} strokeWidth="22" />
        <text className="d" x="2130" y="330" fontSize="150">
          路線図
        </text>
        {/* no transfer between the two near-identical prompts */}
        <path className="ln" strokeWidth="12" strokeLinecap="round" d="M924 790l44 44M968 790l-44 44" />
        <rect x="520" y="1150" width={BAR} height="46" />
        <circle cx="2286" cy="1196" r="64" />
        {/* scattered heap blocks, struck out */}
        {[
          [1262, 1262, 5],
          [1340, 1290, -8],
          [1420, 1256, 12],
          [1504, 1296, -4],
          [1590, 1262, 9],
          [1676, 1292, -11],
          [1760, 1258, 6],
          [1846, 1290, -6],
        ].map(([x, y, r], i) => (
          <rect key={i} x={x} y={y} width="40" height="40" fill="url(#ht-p-40)" transform={`rotate(${r} ${x + 20} ${y + 20})`} />
        ))}
      </Plate>

      <Plate ink="t" w={W} h={H}>
        <path className="ln" d={route(TRUNK)} strokeWidth="22" />
        <path className="ln" d={route(ORIGIN, 40)} strokeWidth="3" strokeDasharray="10 9" />
        {/* GDS loop and the snapshot spur */}
        <path className="ln" strokeWidth="9" d={`M${LOOP.x} ${OY}V${LOOP.y - LOOP.r}`} />
        <circle className="ln" cx={LOOP.x} cy={LOOP.y} r={LOOP.r} strokeWidth="9" />
        <path className="ln" strokeWidth="9" d={route(SPUR)} />
        <rect x="1470" y={LOOP.y - 28} width="56" height="56" />
        {SNAP.map((s) => (
          <circle key={s.x} className="st" cx={s.x} cy={LOOP.y} r="13" strokeWidth="6" />
        ))}
        {LOOP_ST.map((s) => {
          const a = (s.a * Math.PI) / 180;
          return (
            <circle key={s.t} className="st" cx={LOOP.x + Math.cos(a) * LOOP.r} cy={LOOP.y + Math.sin(a) * LOOP.r} r="13" strokeWidth="6" />
          );
        })}
        {/* the hard-negative pair: two stations that look like neighbours and are not connected */}
        <path className="ln" strokeWidth="12" strokeLinecap="round" d="M600 770H900M992 854H1300" />
        <path className="ln" strokeWidth="12" strokeLinecap="round" strokeDasharray="2 22" d="M600 854H770M1130 770H1300" />
        <circle className="st" cx="900" cy="770" r="17" strokeWidth="7" />
        <circle className="st" cx="992" cy="854" r="17" strokeWidth="7" />
        {/* stations */}
        {STATIONS.map((s) => (
          <g key={s.code}>
            <circle className="st" cx={s.x} cy={s.y} r={s.big ? 27 : 18} strokeWidth={s.big ? 9 : 7} />
            {s.big && <circle cx={s.x} cy={s.y} r="8" />}
          </g>
        ))}
        {!reduced && (
          <rect className="ko" x="-17" y="-5" width="34" height="10" rx="5">
            <animateMotion dur="11s" repeatCount="indefinite" path={`M640 ${TY}H2500`} keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear" />
          </rect>
        )}
        {/* timing board */}
        <rect className="ln" x="1500" y="612" width="300" height="190" strokeWidth="6" />
        <path className="ln" strokeWidth="6" d="M1640 587V612" />
        {/* timetable */}
        <rect x="520" y="1226" width={BAR * 2.99} height="46" fill="url(#hatch-t)" />
        <rect className="ln" x="520" y="1226" width={BAR * 2.99} height="46" strokeWidth="4" />
        <path className="ln" strokeWidth="4" d="M520 1136V1290" />
        {/* contiguous store: one train of cars */}
        {Array.from({ length: 15 }, (_, i) => (
          <rect key={i} className="ln" x={1250 + i * 43} y="1150" width="39" height="56" strokeWidth="4" />
        ))}
        <path className="ln" strokeWidth="4" d="M1250 1218H1894" />
        <path className="ln" strokeWidth="5" strokeLinecap="round" d="M1240 1320L1900 1248" />
        {/* eval roundels */}
        {[2110, 2286, 2462].map((x) => (
          <circle key={x} className="ln" cx={x} cy="1196" r="64" strokeWidth="6" />
        ))}
        <path className="ln" strokeWidth="3" d="M500 1076H2660" strokeDasharray="3 9" />
      </Plate>

      <div className="tx">
        <Head no="03" title="semantic-cache" jp="のりかえ" hi="रास्ता" w={W - 120} />

        <div style={at(70, 170, 390)} className="col">
          <h2 className="name">semantic-cache</h2>
          <p className="kicker">llmcache · 2026 · C++20, SIMD</p>
          <p className="lede">
            An in-memory semantic cache that sits in front of an OpenAI-compatible LLM API, so a question someone
            already asked doesn’t pay for a second answer.
          </p>
          <p>
            I drew its lookup path as a Tokyo-style route map. Every prompt boards on the left and gets off at
            Response. The only question is which line it takes.
          </p>
          <p className="fine">
            ※ I don’t print a hit rate on this map. The eval harness exists so that I can’t claim one I haven’t
            measured.
          </p>
          <Chips items={["C++20", "SIMD (NEON / AVX2)", "CMake", "Python"]} />
          <p className="links">
            <a href="https://github.com/rish-kun/semantic-cache">GitHub</a>
          </p>
        </div>

        <h3 className="big sm mis" data-t="Route map of one lookup." style={at(516, 156, 1600)}>
          Route map of one lookup.
        </h3>

        {STATIONS.map((s) => (
          <p key={s.code} className={`stn${s.below ? " below" : ""}`} style={at(s.x, s.y)}>
            <b>{s.code}</b>
            {s.name}
          </p>
        ))}

        <p className="lineid lineid-p" style={at(1290, 362)}>
          Express · exact hit: no embedding, no scan
        </p>
        <p className="lineid" style={at(640, 500)}>
          Vector line · local, all stops
        </p>
        <p className="lineid lineid-y" style={at(2076, 648)}>
          Origin line · a miss
        </p>

        <div className="board" style={at(1500, 612, 300, 190)}>
          <p className="board-n">~10.9 ms</p>
          <p>100,000 × 768-d vectors</p>
          <p>NEON · 2.99× the scalar loop</p>
        </div>
        <p className="note" style={at(1826, 742, 215)}>
          Near enough? The threshold is calibrated on one split and tested on prompts it never saw.
        </p>
        <p className="note" style={at(2444, 742, 226)}>
          The answer is stored with its generation latency and token count.
        </p>

        {LOOP_ST.map((s) => {
          const a = (s.a * Math.PI) / 180;
          const x = LOOP.x + Math.cos(a) * (LOOP.r + 24);
          const y = LOOP.y + Math.sin(a) * (LOOP.r + 24) - (s.a === 180 ? 20 : 0);
          const cls = s.a === 0 ? "l" : s.a === 180 ? "r" : s.a === 90 ? "b" : "t";
          return (
            <p key={s.t} className={`lp lp-${cls}`} style={at(x, y)}>
              {s.t}
            </p>
          );
        })}
        <p className="lp-c" style={at(LOOP.x - 60, LOOP.y - 30, 120)}>
          GDS loop
        </p>
        <p className="note" style={at(2444, 950, 226)}>
          Memory full? Greedy-Dual-Size evicts by latency and token count. An evicted entry leaves all four stops
          in one transaction.
        </p>

        {SNAP.map((s) => (
          <p key={s.x} className="lp lp-b" style={at(s.x, LOOP.y + 24)}>
            {s.t}
          </p>
        ))}
        <p className="lp lp-b" style={at(1498, LOOP.y + 36)}>
          <b>Snapshot depot</b>
        </p>
        <p className="note" style={at(1500, 980, 640)}>
          Warm state is saved as a versioned, little-endian, CRC-32 checksummed snapshot. A corrupt file is left
          untouched, never overwritten.
        </p>

        <p className="stn2" style={at(600, 714)}>
          “sort a list in Python”
        </p>
        <p className="stn2" style={at(1010, 876)}>
          “sort a list in C++”
        </p>
        <p className="note" style={at(600, 900, 360)}>
          <b>No transfer.</b> These two look like neighbours and must not share an answer. 50 of my 190 eval
          prompts are hard negatives like this pair.
        </p>

        <p className="tag" style={at(520, 1094)}>
          <span lang="ja">時刻表</span> Timetable
        </p>
        <p className="barl" style={at(520 + BAR + 14, 1156)}>
          <b>NEON</b> ~10.9 ms
        </p>
        <p className="barl barl-in" style={at(540, 1236)}>
          <b>scalar</b> ≈ 32.7 ms
        </p>
        <p className="fine" style={at(520, 1296, 640)}>
          Scanning 100,000 vectors of 768 dimensions on Apple Silicon, Release build. Throughput holds at about
          26.3 GiB/s from 1,000 to 100,000 vectors.
        </p>

        <p className="tag" style={at(1250, 1094)}>
          <span lang="ja">車両</span> Rolling stock
        </p>
        <p className="fine" style={at(1560, 1100, 340)}>
          FlatVectorStore: one contiguous, row-major std::vector&lt;float&gt;.
        </p>
        <p className="fine" style={at(1250, 1326, 660)}>
          Not one heap allocation per entry. The scan reads memory in a straight line, which is why SIMD pays off.
        </p>

        <p className="tag" style={at(2040, 1094)}>
          <span lang="ja">改札</span> Ticket inspection
        </p>
        {[
          [2110, "190", "labelled prompts"],
          [2286, "50", "hard negatives"],
          [2462, "25", "clusters"],
        ].map(([x, n, t]) => (
          <p key={t} className="roundel" style={at((x as number) - 64, 1132, 128)}>
            <b>{n}</b>
            {t}
          </p>
        ))}
        <p className="fine" style={at(2040, 1278, 620)}>
          An offline replay harness. Clusters are split 15 / 10: fifteen to calibrate the threshold, ten held out to
          test it, across local embedding models.
        </p>
      </div>
    </Spread>
  );
}
