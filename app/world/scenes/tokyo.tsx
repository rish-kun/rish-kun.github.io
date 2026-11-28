import { C, N, Stack, Wsh, blob, block, flats, house, join, lantern, line, person, rect, rng, shop, sketch, smooth, tree, wash, wave, win, type Part } from "../Paint";
import type { P } from "../kit";

export const TOKYO = { x: 4380, y: 130, w: 2500, h: 1900 };

function fuji(): Part {
  const body: P[] = [
    [4060, 1236],
    [4400, 985],
    [4590, 730],
    [4650, 668],
    [4700, 676],
    [4752, 662],
    [4800, 722],
    [5010, 990],
    [5350, 1236],
  ];
  const snow: P[] = [
    [4590, 730],
    [4650, 668],
    [4700, 676],
    [4752, 662],
    [4800, 722],
    [4868, 812],
    [4812, 790],
    [4790, 860],
    [4744, 800],
    [4700, 880],
    [4660, 806],
    [4610, 860],
    [4590, 790],
    [4540, 800],
  ];
  return {
    w: <Wsh d={smooth(body, true, 0.35)} c="url(#fuji)" o={1} e={0.22} />,
    g: <path d={smooth(snow, true, 0.25)} fill={C.white} fillOpacity={0.9} />,
    i: (
      <path
        d={smooth(body.slice(1, 8), false, 0.35) + line([4560, 900], [4500, 1010], 3, 3, 0) + line([4850, 900], [4930, 1040], 4, 3, 0) + line([4700, 920], [4690, 1010], 5, 2, 0)}
        strokeWidth={1.6}
      />
    ),
  };
}

function tower(): Part {
  const x = 6470;
  const base = 1238;
  const top = 610;
  const legL: P[] = [
    [x - 92, base],
    [x - 40, 1000],
    [x - 14, 800],
    [x - 4, top],
  ];
  const legR: P[] = legL.map(([px, py]) => [2 * x - px, py]);
  const lat: string[] = [];
  for (let k = 0; k < 9; k++) {
    const t0 = k / 9;
    const t1 = (k + 1) / 9;
    const y0 = base - (base - top) * t0;
    const y1 = base - (base - top) * t1;
    const w0 = 92 * Math.pow(1 - t0, 1.7) + 4;
    const w1 = 92 * Math.pow(1 - t1, 1.7) + 4;
    lat.push(line([x - w0, y0], [x + w1, y1], 300 + k, 0.6, 0), line([x + w0, y0], [x - w1, y1], 320 + k, 0.6, 0), line([x - w1, y1], [x + w1, y1], 340 + k, 0.5, 0));
  }
  return {
    w: (
      <>
        <Wsh d={smooth([...legL, ...legR.slice().reverse()], true, 0.4)} c={C.red} o={0.42} />
        <path d={wash(rect(x - 34, 960, 68, 26), 9, 2, 40)} fill={C.white} fillOpacity={0.6} />
      </>
    ),
    g: <circle cx={x} cy={top - 8} r={46} fill="url(#glow)" />,
    i: <path d={smooth(legL, false, 0.4) + smooth(legR, false, 0.4) + lat.join("") + line([x, top], [x, top - 70], 8, 0.4, 0) + sketch(rect(x - 34, 960, 68, 26), 10, true, 0.8, 2)} strokeWidth={1.2} />,
  };
}

/** A far row: blocks of violet haze with a scatter of lit windows. */
function skyline(): Part[] {
  const r = rng(77);
  const out: Part[] = [];
  let x = 4990;
  while (x < 6840) {
    const w = 56 + r() * 90;
    const h = 90 + r() * r() * 330;
    const top = 1250 - h;
    const dots = Array.from({ length: Math.floor((w * h) / 2600) }, (_, k) => (
      <rect key={k} x={x + 8 + r() * (w - 20)} y={top + 10 + r() * (h - 26)} width={5} height={7} fill={C.amber} fillOpacity={0.5 + r() * 0.5} />
    ));
    out.push({
      u: <path d={smooth(rect(x, top, w, h), true, 0)} />,
      w: <Wsh d={wash(rect(x + 2, top + 2, w - 2, h), 400 + out.length, 3, 80)} c={r() < 0.5 ? "#5b5a8c" : "#6e6494"} o={0.4 + r() * 0.2} e={0.18} />,
      g: dots,
      i: <path d={line([x, top], [x + w, top], 500 + out.length, 1, 2) + line([x, top], [x, 1250], 520 + out.length, 1, 0) + line([x + w, top], [x + w, 1250], 540 + out.length, 1, 0)} strokeWidth={1} />,
    });
    x += w + r() * 22 - 4;
  }
  return out;
}

function row(base: number, from: number, to: number, seed: number, far: boolean): Part[] {
  const r = rng(seed);
  const walls = far ? ["#b9aec4", "#c8b6b4", "#a9a9c4", "#cfbfb5"] : [C.cream, "#d9c7c2", "#c9c4bf", "#e2c2a2", "#cdb9a6"];
  const roofs = far ? ["#5d6388", "#6a6890"] : [C.slate, "#3f5a66", "#6b4a52", "#55607a"];
  const signs = [C.red, C.sea, C.ochre, C.plum];
  const out: Part[] = [];
  let x = from;
  let k = 0;
  while (x < to) {
    const t = r();
    const wall = walls[Math.floor(r() * walls.length)];
    if (t < (far ? 0.2 : 0.42)) {
      const w = 130 + r() * 70;
      const h = (far ? 120 : 140) + r() * 50;
      if (x + w > to + 40) break;
      out.push(house(x, base, w, h, seed + k * 13, wall, roofs[Math.floor(r() * roofs.length)], far ? 0.5 : 0.65));
      x += w + 22 + r() * 16;
    } else if (t < 0.74) {
      const w = 120 + r() * 80;
      const h = (far ? 200 : 180) + r() * 130;
      if (x + w > to + 40) break;
      out.push(flats(x, base, w, h, seed + k * 13, wall, far ? 0.4 : 0.5));
      x += w + 8 + r() * 14;
    } else {
      const w = 74 + r() * 30;
      const h = 220 + r() * 130;
      if (x + w > to + 40) break;
      out.push(shop(x, base, w, h, seed + k * 13, wall, signs[Math.floor(r() * signs.length)]));
      x += w + 30 + r() * 10;
    }
    k++;
  }
  return out;
}

function poles(): Part {
  const xs = [5120, 5470, 5800, 6150, 6490, 6830];
  const top = 1470;
  let d = "";
  xs.forEach((x, k) => {
    d += line([x, 1716], [x + 2, top], 600 + k, 1.2, 0) + line([x - 26, top + 22], [x + 28, top + 20], 610 + k, 0.6, 0) + line([x - 18, top + 44], [x + 20, top + 42], 620 + k, 0.6, 0);
  });
  let wires = "";
  for (let k = 0; k < xs.length - 1; k++) {
    for (const [dy, sag] of [
      [22, 26],
      [44, 34],
    ]) {
      const a = xs[k];
      const b = xs[k + 1];
      wires += smooth([
        [a, top + dy],
        [(a + b) / 2, top + dy + sag],
        [b, top + dy],
      ]);
    }
  }
  return {
    i: (
      <>
        <path d={d} strokeWidth={2.4} />
        <path d={wires} strokeWidth={0.9} strokeOpacity={0.75} />
      </>
    ),
  };
}

function viaduct(): Part {
  const y = 1842;
  const x0 = 4880;
  const x1 = 6872;
  const parts: Part[] = [
    {
      u: <path d={smooth(rect(x0, y, x1 - x0, 30), true, 0)} />,
      w: <Wsh d={wash(rect(x0, y + 2, x1 - x0, 30), 700, 2.5, 120)} c="#8f8a94" o={0.6} />,
      i: (
        <path
          d={line([x0, y], [x1, y], 701, 1.2, 0) + line([x0, y + 31], [x1, y + 31], 702, 1.2, 0) + line([x0, y - 13], [x1, y - 13], 703, 0.8, 0)}
          strokeWidth={1.8}
        />
      ),
    },
  ];
  // piers and arches
  for (let x = x0 + 150, k = 0; x < x1 - 40; x += 235, k++) {
    parts.push({
      u: <path d={smooth(rect(x, y + 31, 34, 124), true, 0)} />,
      w: <Wsh d={wash(rect(x + 2, y + 32, 33, 124), 710 + k, 2, 60)} c="#8f8a94" o={0.5} />,
      i: (
        <path
          d={line([x, y + 31], [x, y + 156], 720 + k, 1, 0) + line([x + 34, y + 31], [x + 34, y + 156], 740 + k, 1, 0) + smooth([[x + 34, y + 60], [x + 60, y + 38], [x + 110, y + 33]]) + smooth([[x, y + 60], [x - 26, y + 38], [x - 76, y + 33]])}
          strokeWidth={1.5}
        />
      ),
    });
    // overhead line masts
    parts.push({ i: <path d={line([x + 17, y - 13], [x + 17, y - 118], 760 + k, 0.8, 0) + line([x + 17, y - 110], [x + 62, y - 110], 780 + k, 0.5, 0)} strokeWidth={1.3} /> });
  }
  parts.push({ i: <path d={wave(x0, y - 104, x1 - x0, 790, 1.2, 235)} strokeWidth={0.9} strokeOpacity={0.7} /> });
  // tunnel mouth where the line leaves the city for the hills
  parts.push({
    w: (
      <>
        <Wsh d={blob(4800, 1880, 190, 130, 795, 10, 0.2)} c={C.green} o={0.6} />
        <path d={blob(4878, 1846, 26, 40, 796, 8, 0.1)} fill={C.indigo} fillOpacity={0.85} />
      </>
    ),
    i: <path d={smooth([[4856, 1880], [4860, 1812], [4884, 1800], [4904, 1814], [4906, 1880]])} strokeWidth={1.8} />,
  });
  return join(...parts);
}

/** Things under the arches: a lantern-lit alley, a few trees, people heading home. */
function street(): Part[] {
  const out: Part[] = [];
  const base = 2000;
  const r = rng(808);
  [5140, 5376, 5612, 5846, 6082, 6318].forEach((x, k) => {
    const wall = [C.cream, "#d9c7c2", "#e2c2a2"][k % 3];
    out.push(
      join(
        block(x, base - 118, 180, 118, 810 + k, wall, 0.55),
        {
          u: <path d={smooth([[x - 8, base - 86], [x + 188, base - 86], [x + 180, base - 118], [x, base - 118]], true, 0)} />,
          w: <Wsh d={wash([[x - 8, base - 84], [x + 188, base - 84], [x + 180, base - 118], [x, base - 118]], 820 + k, 2, 60)} c={[C.indigo, C.red, C.sea][k % 3]} o={0.7} />,
          i: <path d={sketch([[x - 8, base - 86], [x + 188, base - 86], [x + 180, base - 118], [x, base - 118]], 830 + k, true, 1, 2)} strokeWidth={1.4} />,
        },
        win(x + 16, base - 74, 64, 52, 840 + k, true),
        win(x + 104, base - 74, 56, 74, 850 + k, k % 2 === 0, false),
        lantern(x + 92, base - 66, 9, 860 + k),
        lantern(x + 174, base - 64, 9, 870 + k, k % 2 ? "#e9a23b" : C.red),
      ),
    );
    if (k % 2 === 0) out.push(person(x + 210 + r() * 14, base + 4, 46, 880 + k, [C.indigo, C.plum, C.sea][k % 3]));
  });
  out.push(tree(6610, 2004, 46, 891, "#5d7a58", "#8fa27a"), tree(6700, 2006, 36, 892, "#5d7a58", "#8fa27a"), tree(5060, 2006, 40, 893, "#5d7a58", "#8fa27a"));
  return out;
}

export function TokyoArt() {
  return (
    <g>
      <Stack parts={[fuji(), tower(), ...skyline()]} far />
      <Stack parts={row(1478, 4960, 6850, 901, true)} far />
      <Stack parts={[...row(1712, 5010, 6850, 902, false), poles()]} />
      <Stack parts={[viaduct(), ...street()]} />
      <g className="ink">
        <path d={wave(4930, 2010, 1930, 899, 2, 180)} strokeWidth={1.4} strokeOpacity={0.6} />
      </g>
    </g>
  );
}

/** The train is its own small painting so it can slide along the viaduct without repainting the city. */
export function Train() {
  const car = (x: number, k: number) => (
    <g key={k}>
      <path d={wash(rect(x, 4, 196, 58), 30 + k, 1.2, 60)} fill="#efe6d2" />
      <path d={wash(rect(x, 38, 196, 11), 40 + k, 1, 60)} fill="#7fa35b" />
      {[0, 1, 2, 3, 4].map((j) => (
        <path key={j} d={wash(rect(x + 12 + j * 36, 13, 26, 19), 50 + k * 7 + j, 0.8, 30)} fill={j === 2 ? "#3d4a66" : C.amber} />
      ))}
      <path d={sketch(rect(x, 4, 196, 58), 60 + k, true, 0.8, 2) + line([x + 4, 62], [x + 192, 62], 70 + k, 0.5, 0)} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
  return (
    <div className="train-track" aria-hidden style={{ left: 4882, top: 1760, width: 1990, height: 84 }}>
      <svg className="train" width={830} height={84} viewBox="0 0 830 84">
        {[10, 214, 418, 622].map(car)}
      </svg>
    </div>
  );
}

export function TokyoNotes() {
  return (
    <>
      <header className="cartouche l0" style={{ left: 4920, top: 215, width: 1560 }}>
        <p className="carto-kicker">a painted map of my work, from Tokyo to Pilani</p>
        <h1>Rishit Verma</h1>
        <p className="carto-line">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
      </header>

      <div className="kanji l0" aria-hidden style={{ left: 6660, top: 430 }}>
        東京
        <span className="hanko">リ</span>
      </div>

      <N x={5560} y={1120} w={430} r={-2} lod={1} cls="lab on-dusk">
        Tokyo, where I grew up
      </N>
      <N x={5010} y={1568} w={330} r={-3} cls="on-paper">
        I grew up under these wires. My family still lives here, so every trip back starts with this skyline at dusk.
      </N>
      <N x={6240} y={1582} w={330} r={2} cls="on-paper">
        Tokyo runs 3½ hours ahead of Pilani. When it's dusk at home, it's still afternoon for me.
      </N>
      <N x={4400} y={1690} w={330} r={-2} cls="on-paper">
        I plan trips for fun: routes, timetables, the lot. Which is probably why my portfolio came out as a map.
      </N>
    </>
  );
}
