import { C, Lead, N, Stack, Wsh, blob, block, crate, hatch, join, lantern, line, person, rect, rng, sketch, smooth, tree, wash, wave, win, type Part } from "../Paint";
import type { P } from "../kit";
import { R, type Rect } from "../stops";

const BASE = 2560;
const X0 = 2990; // hall
const X1 = 3900;
const SHELF_Y = 2318;

function hill(): Part {
  return {
    w: (
      <>
        <Wsh d={smooth([[2780, 2640], [2900, 2580], [3300, 2548], [3900, 2548], [4300, 2590], [4520, 2680], [4420, 2900], [3900, 2990], [3200, 2980], [2840, 2860]], true)} c="#7f9a5c" o={0.42} e={0.2} />
        <path d={blob(3500, 2660, 640, 70, 2001, 12, 0.2)} fill={C.indigo} fillOpacity={0.16} />
        {/* the path down from the back door */}
        <path d={smooth([[3020, 2600], [2950, 2680], [2900, 2790], [2960, 2900], [3120, 2990]])} fill="none" stroke="#e9d7a6" strokeWidth={38} strokeOpacity={0.75} strokeLinecap="round" />
      </>
    ),
  };
}

/** The long hall, cut open: one shelf, end to end. */
function hallPart(): Part {
  const top = 2250;
  const outline: P[] = [
    [X0, BASE],
    [X0, top],
    [X1, top],
    [X1, BASE],
  ];
  const roof: P[] = [
    [X0 - 30, top + 4],
    [X0 + 40, top - 74],
    [X1 - 10, top - 74],
    [X1 + 6, top + 4],
  ];
  const r = rng(2100);
  const palette = [C.indigo, C.sea, C.brick, C.ochre, C.plum, C.green, C.slate, C.terra];
  const spines = [];
  for (let x = X0 + 26; x < X1 - 30; ) {
    const w = 7 + r() * 6;
    const h = 52 + r() * 22;
    spines.push(<rect key={spines.length} x={x} y={SHELF_Y + 80 - h} width={w} height={h} fill={palette[Math.floor(r() * palette.length)]} fillOpacity={0.92} />);
    x += w + 2;
  }
  return join(
    {
      u: <path d={smooth([...outline], true, 0) + smooth(roof, true, 0)} />,
      w: (
        <>
          <Wsh d={wash(outline, 2101, 4, 110)} c="#ecd9b4" o={0.75} />
          <Wsh d={wash(roof, 2102, 3, 110)} c={C.slate} o={0.8} />
          <path d={wash(rect(X0 + 6, 2446, X1 - X0 - 12, BASE - 2448), 2103, 3, 110)} fill={C.wood} fillOpacity={0.28} />
          <path d={wash(rect(X0 + 14, SHELF_Y - 4, X1 - X0 - 28, 92), 2104, 2, 110)} fill={C.wood} fillOpacity={0.5} />
        </>
      ),
      g: (
        <>
          {spines}
          {/* the lantern's beam: a handful of spines read at one glance */}
          <path className="beam" d={smooth([[3462, 2496], [3398, SHELF_Y + 82], [3398, SHELF_Y], [3530, SHELF_Y], [3530, SHELF_Y + 82]], true, 0)} fill="#ffe7a0" fillOpacity={0.55} />
        </>
      ),
      i: (
        <>
          <path d={sketch(outline, 2105, false, 1.8, 5) + sketch(roof, 2106, true, 1.4, 4)} strokeWidth={2.4} />
          <path
            d={
              sketch(rect(X0 + 14, SHELF_Y - 4, X1 - X0 - 28, 92), 2107, true, 1.2, 4) +
              line([X0 + 4, 2446], [X1 - 4, 2446], 2108, 1.2, 0) +
              // the rail the lantern rides
              line([X0 + 30, 2470], [X1 - 30, 2470], 2109, 0.6, 0) +
              line([3462, 2470], [3462, 2490], 2110, 0.2, 0) +
              sketch(rect(3398, SHELF_Y - 8, 132, 98), 2111, true, 1.5, 6)
            }
            strokeWidth={1.6}
          />
          <path d={Array.from({ length: 13 }, (_, k) => wave(X0 + 44 + k * 66, top - 40, 40, 2120 + k, 1.5, 13)).join("")} strokeWidth={1} strokeOpacity={0.5} />
          <path d={hatch(X0 + 8, 2452, X1 - X0 - 16, 100, 2130, 34, 1.4)} strokeWidth={0.8} strokeOpacity={0.25} />
        </>
      ),
    },
    lantern(3462, 2504, 13, 2140, C.ochre),
    person(3330, BASE, 84, 2141, C.plum),
    person(3700, BASE, 80, 2142, C.sea),
    win(X0 + 60, 2476, 40, 58, 2143, true),
    win(X1 - 110, 2476, 40, 58, 2144, true),
  );
}

/** The front desk: exact matches are answered here and never reach the shelf. */
function porch(): Part {
  const x = 2800;
  return join(
    block(x, 2400, 190, 160, 2200, "#e3c9a2", 0.7),
    {
      u: <path d={smooth([[x - 18, 2400], [x + 95, 2330], [x + 208, 2400]], true, 0)} />,
      w: <Wsh d={wash([[x - 18, 2402], [x + 95, 2330], [x + 208, 2402]], 2201, 2.5, 70)} c={C.brick} o={0.8} />,
      g: <path d={wash(rect(x + 26, 2492, 120, 68), 2202, 2, 60)} fill="#a8734a" />,
      i: (
        <path
          d={sketch([[x - 18, 2400], [x + 95, 2330], [x + 208, 2400]], 2203, false) + sketch(rect(x + 26, 2492, 120, 68), 2204, true, 1, 2) + [0, 1, 2, 3, 4].map((k) => line([x + 36 + k * 22, 2500], [x + 36 + k * 22, 2552], 2210 + k, 0.4, 0)).join("")}
          strokeWidth={1.6}
        />
      ),
    },
    lantern(x + 164, 2440, 10, 2220),
    person(x + 86, 2494, 76, 2221, C.indigo, true),
    person(x - 30, BASE + 6, 78, 2222, C.terra),
  );
}

/** The observatory at the far end. */
function dome(): Part {
  const x = X1;
  const w = 250;
  const top = 2170;
  const cx = x + w / 2;
  const arc: P[] = [];
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI + (k / 12) * Math.PI;
    arc.push([cx + Math.cos(a) * (w / 2 + 8), top + Math.sin(a) * 130]);
  }
  const scope: P[] = [
    [cx - 16, top - 70],
    [cx - 150, top - 196],
    [cx - 128, top - 220],
    [cx + 6, top - 96],
  ];
  return join(
    {
      u: <path d={smooth(rect(x, top, w, BASE - top), true, 0) + smooth(arc, true, 0.5)} />,
      w: (
        <>
          <Wsh d={wash(rect(x + 2, top, w - 2, BASE - top), 2300, 3, 90)} c="#e6d3b1" o={0.75} />
          <Wsh d={smooth(arc, true, 0.5)} c="#7aa39b" o={0.75} />
          <path d={wash([[x + w * 0.62, top], [x + w, top], [x + w, BASE], [x + w * 0.62, BASE]], 2301, 3, 90)} fill={C.indigo} fillOpacity={0.18} />
          <path d={smooth([[cx - 26, top - 4], [cx - 30, top - 124], [cx + 22, top - 128], [cx + 26, top - 4]], true, 0.3)} fill={C.indigo} fillOpacity={0.7} />
        </>
      ),
      g: <path d={smooth(scope, true, 0)} fill="#c9a24e" />,
      i: (
        <>
          <path d={sketch(rect(x, top, w, BASE - top), 2302, false, 1.6, 4) + smooth(arc, false, 0.5)} strokeWidth={2.2} />
          <path d={sketch(scope, 2303, true, 0.8, 2) + line([cx - 60, top], [cx - 78, top - 134], 2304, 0.6, 0) + smooth([[cx - 70, top - 6], [cx - 76, top - 66], [cx - 60, top - 112]]) + smooth([[cx + 66, top - 4], [cx + 70, top - 60], [cx + 54, top - 104]]) + line([x, top + 70], [x + w, top + 70], 2305, 1, 0)} strokeWidth={1.4} />
        </>
      ),
    },
    win(cx - 22, 2290, 44, 70, 2306, true),
    win(cx - 22, 2420, 44, 70, 2307, false),
  );
}

/** A star chart inset: the query, and the nearest thing to it. */
export const CHART = { cx: 3570, cy: 1992, r: 168 };
function chart(): Part {
  const { cx, cy, r: R0 } = CHART;
  const r = rng(2400);
  const stars: P[] = Array.from({ length: 46 }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * (R0 - 26);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d] as P;
  });
  const q: P = [cx + 20, cy - 8];
  const nn: P = [cx + 74, cy - 50];
  return {
    u: <circle cx={cx} cy={cy} r={R0} />,
    w: <Wsh d={blob(cx, cy, R0, R0, 2401, 16, 0.03)} c="url(#dusk)" o={1} e={0.3} ew={5} />,
    g: (
      <>
        {stars.map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={2.2 + (k % 4)} fill={C.white} fillOpacity={0.75} />
        ))}
        <circle cx={nn[0]} cy={nn[1]} r={8} fill={C.amber} />
        <circle cx={q[0]} cy={q[1]} r={7} fill={C.white} />
        <path d={`M${q[0]} ${q[1]}L${nn[0]} ${nn[1]}`} stroke={C.amber} strokeWidth={2.5} strokeDasharray="5 6" />
        <circle cx={nn[0]} cy={nn[1]} r={20} fill="none" stroke={C.amber} strokeWidth={2.5} />
        {/* the telescope's line of sight */}
        <path d={`M${cx + 150} ${cy + 152}L3880 1962`} stroke={C.white} strokeOpacity={0.001} />
      </>
    ),
    i: (
      <>
        <path d={blob(cx, cy, R0, R0, 2402, 18, 0.012) + blob(cx, cy, R0 + 12, R0 + 12, 2403, 18, 0.012)} strokeWidth={1.8} />
        <path d={smooth([[cx + 150, cy + 60], [3800, 2030], [3880, 1978]])} strokeWidth={1.3} strokeDasharray="4 9" />
      </>
    ),
  };
}

/** Under the floor: the snapshot, sealed. */
function vault(): Part {
  const x = 3540;
  const y = 2600;
  return join(
    {
      u: <path d={smooth(rect(x, y, 280, 132), true, 0)} />,
      w: <Wsh d={wash(rect(x, y + 2, 280, 130), 2500, 3, 80)} c="#6d5a57" o={0.6} />,
      g: <circle cx={x + 70} cy={y + 78} r={76} fill="url(#glow)" />,
      i: (
        <>
          <path d={sketch(rect(x, y, 280, 132), 2501, true, 1.4, 4) + line([x + 140, BASE], [x + 140, y], 2502, 0.6, 0)} strokeWidth={1.8} />
          <path d={hatch(x + 4, y + 4, 272, 124, 2503, 16, 0.9)} strokeWidth={0.8} strokeOpacity={0.3} />
        </>
      ),
    },
    crate(x + 150, y + 124, 92, 2504, "#a8734a"),
    lantern(x + 70, y + 66, 11, 2505, C.ochre),
  );
}

/** The cart at the back door: what leaves when the budget is full. */
function cart(): Part {
  const x = 2850;
  const y = 2760;
  const r = rng(2600);
  return {
    u: <path d={smooth(rect(x, y - 60, 130, 60), true, 0)} />,
    w: <Wsh d={wash(rect(x + 2, y - 58, 128, 58), 2601, 2, 50)} c={C.wood} o={0.7} />,
    g: (
      <>
        {Array.from({ length: 9 }, (_, k) => (
          <rect key={k} x={x + 10 + k * 12.5} y={y - 60 - 26 - r() * 20} width={9.5} height={46} fill={[C.brick, C.ochre, C.sea, C.plum][k % 4]} transform={`rotate(${(r() - 0.5) * 14} ${x + 14 + k * 12.5} ${y - 60})`} />
        ))}
      </>
    ),
    i: (
      <path
        d={sketch(rect(x, y - 60, 130, 60), 2602, true, 1, 3) + blob(x + 30, y + 6, 20, 20, 2603, 9, 0.05) + blob(x + 104, y + 6, 20, 20, 2604, 9, 0.05) + line([x + 130, y - 40], [x + 190, y - 70], 2605, 0.8, 0) + line([x + 30, y - 14], [x + 30, y + 26], 2606, 0.2, 0) + line([x + 104, y - 14], [x + 104, y + 26], 2607, 0.2, 0)}
        strokeWidth={1.6}
      />
    ),
  };
}

/** Two cards on easels that look the same and aren't: the hard negatives. */
function twins(): Part {
  const card = (x: number, k: number): Part => ({
    u: <path d={smooth(rect(x, 2700, 150, 104), true, 0)} />,
    w: <Wsh d={wash(rect(x + 2, 2702, 148, 102), 2700 + k, 2, 50)} c="#f4e6c6" o={0.95} />,
    g: <circle cx={x + 124} cy={2722} r={11} fill={k ? C.sea : C.ochre} />,
    i: (
      <path
        d={sketch(rect(x, 2700, 150, 104), 2710 + k, true, 1, 3) + line([x + 28, 2804], [x + 10, 2880], 2720 + k, 0.8, 0) + line([x + 122, 2804], [x + 140, 2880], 2730 + k, 0.8, 0) + line([x + 75, 2804], [x + 75, 2866], 2740 + k, 0.8, 0)}
        strokeWidth={1.6}
      />
    ),
  });
  return join(card(3960, 0), card(4150, 1), person(4350, 2884, 80, 2750, C.brick));
}

export function CacheArt() {
  return (
    <g>
      <Stack parts={[hill()]} />
      <Stack parts={[tree(2790, 2330, 60, 2801), tree(4270, 2540, 70, 2802), tree(4380, 2570, 50, 2803), tree(4480, 2780, 56, 2805), chart(), vault(), hallPart(), porch(), dome(), cart(), twins(), tree(3160, 2900, 52, 2804)]} />
      <g className="ink">
        <Lead lod={2} seed={2901} pts={[[3270, 2190], [3330, 2250], [3420, 2300]]} />
        <Lead lod={2} seed={2902} pts={[[3060, 2760], [3020, 2740], [2990, 2730]]} />
        <Lead lod={2} seed={2903} pts={[[3480, 2790], [3520, 2740], [3560, 2716]]} />
      </g>
    </g>
  );
}

export function CacheNotes({ onFocus }: { onFocus: (r: Rect) => void }) {
  return (
    <>
      <h2 className="title l0" style={{ left: 2800, top: 1640 }}>
        <button type="button" onClick={() => onFocus(R.cache)}>
          semantic-cache
        </button>
        <small>a C++20 cache in front of an LLM API</small>
      </h2>
      <N x={2810} y={1850} w={270} lod={1} cls="big">
        <a href="https://github.com/rish-kun/semantic-cache">GitHub</a>
        <span className="tiny"> &nbsp;2026</span>
      </N>

      <N x={3770} y={1800} w={370} r={1} cls="on-paper small">
        A prompt becomes a point in a sky of embeddings. The answer I can reuse belongs to its <b>nearest neighbour</b>: the stored prompt with the highest dot product.
      </N>
      <N x={2760} y={2110} w={250} r={-1.5} cls="on-paper small">
        The front desk goes first: a <b>normalized exact match</b> is answered here and never touches the shelf.
      </N>
      <N x={3050} y={2090} w={0} lod={1} cls="lab nowrap">
        one long shelf
      </N>
      <N x={3030} y={1900} w={340} r={-0.5} cls="small">
        <code>FlatVectorStore</code>: every embedding on one contiguous, row-major shelf (a single <code>std::vector&lt;float&gt;</code>), not a heap allocation per entry.
      </N>
      <N x={2770} y={2330} w={0} lod={1} cls="tag far-only nowrap">
        exact match first
      </N>
      <N x={4190} y={2020} w={0} lod={1} cls="tag far-only nowrap">
        100k × 768-d in ~10.9 ms
      </N>
      <N x={3560} y={2748} w={0} lod={1} cls="tag far-only nowrap">
        CRC-32 snapshot
      </N>
      <N x={3990} y={2900} w={0} lod={1} cls="tag far-only nowrap">
        190 prompts, 50 hard negatives
      </N>
      <N x={3966} y={2716} w={140} cls="card">
        sort a list in Python
      </N>
      <N x={4156} y={2716} w={140} cls="card">
        sort a list in C++
      </N>
      <N x={4190} y={1990} w={400} r={1.5} cls="on-paper">
        <span className="num">~10.9 ms</span>
        to scan 100,000 vectors of 768 dimensions with NEON and AVX2 dot-product kernels: <b>2.99×</b> the scalar loop, holding ~26.3 GiB/s from 1,000 to 100,000 vectors (Apple Silicon, Release, NEON).
      </N>
      <N x={2790} y={2800} w={0} lod={1} cls="lab nowrap">
        who leaves
      </N>
      <N x={3060} y={2690} w={410} r={-1}>
        When the memory budget is full, <b>Greedy-Dual-Size</b> picks who leaves, weighing each entry by how long it took to generate and how many tokens it holds. An eviction is removed from the entry store, exact index, vector index and heap in one transaction.
      </N>
      <N x={3480} y={2790} w={430} r={1}>
        In the cellar: a versioned, little-endian snapshot sealed with a <b>CRC-32</b>. Temp file, flush and sync, atomic rename. A corrupt snapshot is left untouched, never overwritten.
      </N>
      <N x={3950} y={2900} w={560} r={-1}>
        <span className="num">190 prompts · 50 hard negatives</span>
        My offline replay eval: 25 clusters, split 15/10 to calibrate the threshold and test it held-out. The twins are pairs like &ldquo;sort a list in Python&rdquo; vs &ldquo;sort a list in C++&rdquo;, which must <b>not</b> match.
      </N>
    </>
  );
}
