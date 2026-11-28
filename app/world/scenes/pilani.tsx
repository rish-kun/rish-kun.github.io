import { C, Lead, N, Stack, Wsh, blob, block, crate, hatch, join, lantern, line, person, rect, rng, sketch, smooth, tree, wash, wave, win, type Part } from "../Paint";
import type { P } from "../kit";
import { R, type Rect } from "../stops";

/* ───────────────────────── the campus ───────────────────────── */

function mainBuilding(): Part {
  const x = 1150;
  const w = 800;
  const base = 1600;
  const top = 1410;
  const tx = 1500;
  const tw = 100;
  const ttop = 1150;
  const parts: Part[] = [
    {
      u: <path d={smooth(rect(x, top, w, base - top), true, 0) + smooth(rect(tx, ttop, tw, base - ttop), true, 0)} />,
      w: (
        <>
          <Wsh d={wash(rect(x + 3, top + 2, w - 4, base - top), 4000, 4, 110)} c="#eccfa6" o={0.75} />
          <Wsh d={wash(rect(tx + 2, ttop, tw - 2, top - ttop + 6), 4001, 3, 80)} c="#e9c39c" o={0.8} />
          <path d={wash(rect(x + w * 0.56, top, w * 0.44, base - top), 4002, 3, 110)} fill={C.terra} fillOpacity={0.14} />
          <path d={wash(rect(tx + tw * 0.55, ttop, tw * 0.45, top - ttop), 4003, 2, 80)} fill={C.terra} fillOpacity={0.22} />
          {/* the dome */}
          <Wsh d={smooth([[tx - 6, ttop], [tx + 6, ttop - 50], [tx + tw / 2, ttop - 84], [tx + tw - 6, ttop - 50], [tx + tw + 6, ttop]], true, 0.45)} c={C.pink} o={0.85} />
        </>
      ),
      g: <circle cx={tx + tw / 2} cy={ttop + 76} r={30} fill={C.white} />,
      i: (
        <>
          <path d={sketch(rect(x, top, w, base - top), 4004, true, 1.8, 5) + line([tx, top], [tx, ttop], 4005, 1.2, 0) + line([tx + tw, top], [tx + tw, ttop], 4006, 1.2, 0) + line([tx - 10, ttop], [tx + tw + 10, ttop], 4007, 1, 3)} strokeWidth={2.2} />
          <path
            d={
              smooth([[tx - 6, ttop], [tx + 6, ttop - 50], [tx + tw / 2, ttop - 84], [tx + tw - 6, ttop - 50], [tx + tw + 6, ttop]], false, 0.45) +
              line([tx + tw / 2, ttop - 84], [tx + tw / 2, ttop - 150], 4008, 0.4, 0) +
              blob(tx + tw / 2, ttop + 76, 30, 30, 4009, 10, 0.03) +
              line([tx + tw / 2, ttop + 76], [tx + tw / 2, ttop + 56], 4010, 0.2, 0) +
              line([tx + tw / 2, ttop + 76], [tx + tw / 2 + 16, ttop + 84], 4011, 0.2, 0) +
              line([x - 10, top + 96], [x + w + 10, top + 96], 4012, 1.2, 0) +
              line([x - 14, top], [x + w + 14, top], 4013, 1.2, 0) +
              line([tx, ttop + 130], [tx + tw, ttop + 130], 4014, 0.6, 0) +
              line([tx, ttop + 190], [tx + tw, ttop + 190], 4015, 0.6, 0)
            }
            strokeWidth={1.5}
          />
        </>
      ),
    },
  ];
  // two storeys of arches
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < 15; k++) {
      const ax = x + 22 + k * 51.5;
      if (ax + 38 > tx - 6 && ax < tx + tw + 6) continue;
      const ay = top + 20 + row * 96;
      const arch: P[] = [
        [ax, ay + 68],
        [ax, ay + 20],
        [ax + 18, ay],
        [ax + 36, ay + 20],
        [ax + 36, ay + 68],
      ];
      parts.push({
        w: <path d={smooth(arch, true, 0.5)} fill={row ? C.slate : "#7a5a66"} fillOpacity={0.5} />,
        i: <path d={smooth(arch, false, 0.5)} strokeWidth={1.2} />,
      });
    }
  }
  // the fest's flag on the tower
  parts.push({
    g: <path d={smooth([[tx + tw / 2, ttop - 150], [tx + tw / 2 + 62, ttop - 138], [tx + tw / 2 + 40, ttop - 124], [tx + tw / 2 + 60, ttop - 108], [tx + tw / 2, ttop - 112]], true, 0.2)} fill={C.saffron} />,
    i: <path d={smooth([[tx + tw / 2, ttop - 150], [tx + tw / 2 + 62, ttop - 138], [tx + tw / 2 + 40, ttop - 124], [tx + tw / 2 + 60, ttop - 108], [tx + tw / 2, ttop - 112]], false, 0.2)} strokeWidth={1.3} />,
  });
  parts.push(person(1420, base + 6, 54, 4030, C.terra), person(1460, base + 8, 50, 4031, C.sea), person(1700, base + 6, 54, 4032, C.plum), tree(1090, base + 6, 62, 4033, "#6d8048", "#9aa66a"), tree(2000, base + 4, 54, 4034, "#6d8048", "#9aa66a"));
  return join(...parts);
}

/** Hostels: rows of rooms, some already allotted. Every room has a capacity; every wing has rules. */
function hostel(): Part {
  const x = 330;
  const w = 640;
  const base = 1650;
  const top = 1470;
  const r = rng(4100);
  const parts: Part[] = [
    block(x, top, w, base - top, 4101, "#e8c7a0", 0.7),
    {
      u: <path d={smooth(rect(x - 12, top - 22, w + 24, 22), true, 0)} />,
      w: <Wsh d={wash(rect(x - 12, top - 22, w + 24, 24), 4102, 2, 100)} c={C.terra} o={0.75} />,
      i: <path d={sketch(rect(x - 12, top - 22, w + 24, 22), 4103, true, 1, 3) + line([x, top + 90], [x + w, top + 90], 4104, 1, 0)} strokeWidth={1.6} />,
    },
  ];
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k < 13; k++) {
      const dx = x + 16 + k * 48;
      const dy = top + 18 + row * 90;
      const filled = r() < 0.62;
      parts.push({
        w: <path d={wash(rect(dx, dy, 32, 58), 4110 + row * 20 + k, 1.2, 40)} fill={filled ? [C.sea, C.ochre, C.plum, C.green][Math.floor(r() * 4)] : C.slate} fillOpacity={filled ? 0.75 : 0.22} />,
        i: <path d={sketch(rect(dx, dy, 32, 58), 4150 + row * 20 + k, true, 0.7, 1.5)} strokeWidth={1.1} />,
      });
    }
  }
  parts.push(tree(280, base + 6, 58, 4190, "#6d8048", "#9aa66a"), tree(1010, base + 4, 46, 4191, "#6d8048", "#9aa66a"), person(700, base + 8, 52, 4192, C.indigo), person(560, base + 6, 50, 4193, C.red));
  return join(...parts);
}

/** A striped fest tent. */
function tent(x: number, base: number, w: number, h: number, seed: number, a: string, b: string): Part {
  const top = base - h;
  const roof: P[] = [
    [x - 14, top + h * 0.42],
    [x + w / 2, top],
    [x + w + 14, top + h * 0.42],
  ];
  const stripes = [];
  const n = 6;
  for (let k = 0; k < n; k++) {
    const x0 = x - 14 + ((w + 28) * k) / n;
    const x1 = x - 14 + ((w + 28) * (k + 1)) / n;
    stripes.push(<path key={k} d={wash([[x0, top + h * 0.42], [x + w / 2, top], [x1, top + h * 0.42]], seed + k, 1.5, 60)} fill={k % 2 ? a : b} fillOpacity={0.82} />);
  }
  return {
    u: <path d={smooth([...roof, [x + w, base], [x, base]], true, 0)} />,
    w: (
      <>
        {stripes}
        <path d={wash(rect(x, top + h * 0.42, w, h * 0.58), seed + 10, 2, 60)} fill="#f3dcae" fillOpacity={0.6} />
      </>
    ),
    g: <circle cx={x + w / 2} cy={base - h * 0.25} r={w * 0.42} fill="url(#glow)" />,
    i: (
      <path
        d={sketch(roof, seed + 11, false, 1.2, 3) + line([x, top + h * 0.42], [x, base], seed + 12, 1, 0) + line([x + w, top + h * 0.42], [x + w, base], seed + 13, 1, 0) + line([x + w / 2, top], [x + w / 2, top - 26], seed + 14, 0.3, 0) + smooth([[x + w * 0.3, base], [x + w * 0.36, top + h * 0.56], [x + w / 2, top + h * 0.46], [x + w * 0.64, top + h * 0.56], [x + w * 0.7, base]])}
        strokeWidth={1.6}
      />
    ),
  };
}

function fest(): Part[] {
  const base = 1690;
  const gx = 2030;
  const lights: P[] = [
    [1550, 1010],
    [1800, 1300],
    [2038, 1470],
    [2130, 1530],
    [2222, 1470],
    [2330, 1560],
    [2440, 1500],
    [2560, 1570],
    [2660, 1500],
  ];
  const r = rng(4200);
  const bulbs: P[] = [];
  for (let k = 0; k < lights.length - 1; k++) {
    for (let j = 1; j < 6; j++) {
      const t = j / 6;
      bulbs.push([lights[k][0] + (lights[k + 1][0] - lights[k][0]) * t, lights[k][1] + (lights[k + 1][1] - lights[k][1]) * t + Math.sin(t * Math.PI) * 26]);
    }
  }
  return [
    // the gate
    {
      u: <path d={smooth(rect(gx, 1470, 192, 62), true, 0)} />,
      w: <Wsh d={wash(rect(gx, 1472, 192, 60), 4201, 2, 60)} c={C.terra} o={0.85} />,
      g: <path d={wave(gx + 22, 1502, 148, 4202, 5, 16)} stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />,
      i: (
        <path
          d={sketch(rect(gx, 1470, 192, 62), 4203, true, 1.2, 3) + line([gx + 8, 1532], [gx + 8, base], 4204, 1, 0) + line([gx + 26, 1532], [gx + 26, base], 4205, 1, 0) + line([gx + 166, 1532], [gx + 166, base], 4206, 1, 0) + line([gx + 184, 1532], [gx + 184, base], 4207, 1, 0)}
          strokeWidth={1.8}
        />
      ),
    },
    // the QR booth at the gate
    join(block(gx + 52, base - 86, 60, 86, 4210, "#f1e3c2", 0.9), {
      g: (
        <>
          {Array.from({ length: 16 }, (_, k) => (r() < 0.55 ? <rect key={k} x={gx + 66 + (k % 4) * 8} y={base - 70 + Math.floor(k / 4) * 8} width={7} height={7} fill={C.ink} /> : null))}
        </>
      ),
    }),
    tent(2260, base, 150, 190, 4220, C.terra, "#f4e2bd"),
    tent(2430, base + 6, 130, 160, 4230, C.sea, "#f4e2bd"),
    tent(2570, base, 120, 176, 4240, C.saffron, C.pink),
    // a food stall, steam rising
    join(block(2150, base + 84, 132, 70, 4250, "#c98c5a", 0.75), {
      u: <path d={smooth([[2136, base + 84], [2296, base + 84], [2282, base + 54], [2150, base + 54]], true, 0)} />,
      w: <Wsh d={wash([[2136, base + 84], [2296, base + 84], [2282, base + 54], [2150, base + 54]], 4251, 2, 50)} c={C.red} o={0.8} />,
      i: (
        <>
          <path d={sketch([[2136, base + 84], [2296, base + 84], [2282, base + 54], [2150, base + 54]], 4252, true, 1, 2)} strokeWidth={1.5} />
          <path d={smooth([[2196, base + 50], [2188, base + 30], [2202, base + 12], [2192, base - 8]]) + smooth([[2232, base + 50], [2240, base + 28], [2228, base + 10], [2238, base - 10]])} strokeWidth={1.2} strokeOpacity={0.55} />
        </>
      ),
    }),
    person(2110, base + 156, 56, 4260, C.indigo),
    person(2320, base + 160, 54, 4261, C.plum),
    person(2360, base + 158, 50, 4262, C.sea),
    person(2140, base + 6, 54, 4263, C.red),
    person(2520, base + 60, 52, 4264, C.terra),
    {
      g: bulbs.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={5.5} fill={[C.amber, "#f6e2a0", C.pink, C.aqua][k % 4]} />),
      i: <path d={lights.slice(0, -1).map((p, k) => smooth([p, [(p[0] + lights[k + 1][0]) / 2, (p[1] + lights[k + 1][1]) / 2 + 30], lights[k + 1]])).join("") + [2222, 2440, 2660].map((x, k) => line([x, base], [x, lights[4 + k * 2][1]], 4270 + k, 0.8, 0)).join("")} strokeWidth={1} />,
    },
  ];
}

/** The Wall Street Club's stall, and a signpost for a summer away. */
function roadside(): Part[] {
  const x = 380;
  const base = 2130;
  return [
    join(block(x, base - 110, 230, 110, 4300, "#d9b48a", 0.75), {
      u: <path d={smooth([[x - 16, base - 110], [x + 246, base - 110], [x + 232, base - 160], [x, base - 160]], true, 0)} />,
      w: (
        <>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={wash([[x - 16 + k * 43.6, base - 110], [x - 16 + (k + 1) * 43.6, base - 110], [x + (k + 1) * 38.6, base - 160], [x + k * 38.6, base - 160]], 4301 + k, 1.2, 50)} fill={k % 2 ? "#2f5d50" : "#f1e3c2"} fillOpacity={0.85} />
          ))}
        </>
      ),
      g: (
        <>
          <path d={wash(rect(x + 20, base - 92, 110, 66), 4310, 1.2, 40)} fill="#33403c" />
          <path d={smooth([[x + 30, base - 44], [x + 52, base - 56], [x + 70, base - 50], [x + 92, base - 72], [x + 120, base - 80]])} stroke="#f6e2a0" strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ),
      i: <path d={sketch([[x - 16, base - 110], [x + 246, base - 110], [x + 232, base - 160], [x, base - 160]], 4311, true, 1, 2) + sketch(rect(x + 20, base - 92, 110, 66), 4312, true, 0.8, 2)} strokeWidth={1.5} />,
    }),
    person(x + 176, base - 2, 70, 4313, C.indigo),
    // signpost
    {
      u: <path d={smooth([[1250, 1990], [1410, 1990], [1440, 2015], [1410, 2040], [1250, 2040]], true, 0)} />,
      w: <Wsh d={wash([[1250, 1990], [1410, 1990], [1440, 2015], [1410, 2040], [1250, 2040]], 4320, 1.5, 50)} c="#d9b48a" o={0.9} />,
      i: <path d={sketch([[1250, 1990], [1410, 1990], [1440, 2015], [1410, 2040], [1250, 2040]], 4321, true, 1, 2) + line([1300, 2040], [1298, 2140], 4322, 1, 0) + line([1312, 2040], [1312, 2140], 4323, 1, 0)} strokeWidth={1.6} />,
    },
    tree(1180, 2140, 44, 4324, "#6d8048", "#9aa66a"),
  ];
}

/* ───────────────────────── the desert ───────────────────────── */

function camel(x: number, base: number, s: number, seed: number, blanket: string, load: string): Part {
  const top = base - 170 * s;
  const p = (px: number, py: number): P => [x + px * s, top + py * s];
  const body: P[] = [p(20, 70), p(52, 46), p(84, 22), p(112, 44), p(138, 62), p(156, 30), p(170, 14), p(196, 18), p(200, 30), p(178, 38), p(170, 64), p(154, 92), p(120, 102), p(60, 102), p(24, 94)];
  const rug: P[] = [p(58, 40), p(112, 40), p(118, 84), p(52, 84)];
  const legs = [
    [p(44, 98), p(38, 134), p(42, 168)],
    [p(60, 100), p(64, 136), p(58, 168)],
    [p(138, 96), p(140, 134), p(134, 168)],
    [p(150, 92), p(156, 132), p(154, 168)],
  ];
  return {
    u: <path d={smooth(body, true, 0.5)} />,
    w: (
      <>
        <Wsh d={smooth(body, true, 0.5)} c="#c58f55" o={0.8} />
        {legs.map((l, k) => (
          <path key={k} d={smooth(l)} fill="none" stroke="#b47f4a" strokeWidth={9 * s} strokeOpacity={0.75} strokeLinecap="round" />
        ))}
        <path d={blob(x + 100 * s, base + 4, 110 * s, 9 * s, seed + 9, 9, 0.2)} fill={C.terra} fillOpacity={0.3} />
      </>
    ),
    g: (
      <>
        <path d={smooth(rug, true, 0.2)} fill={blanket} />
        <path d={smooth([p(56, 54), p(114, 54)])} stroke={C.white} strokeWidth={4 * s} strokeDasharray="6 6" fill="none" />
        <path d={smooth([p(54, 70), p(116, 70)])} stroke={C.amber} strokeWidth={4 * s} fill="none" />
        <path d={wash([p(62, 6), p(108, 6), p(110, 40), p(60, 40)], seed + 3, 1.5, 40)} fill={load} />
      </>
    ),
    i: (
      <path
        d={smooth(body, true, 0.5) + sketch(rug, seed + 1, true, 0.8, 2) + sketch([p(62, 6), p(108, 6), p(110, 40), p(60, 40)], seed + 2, true, 0.8, 2) + line(p(85, 6), p(85, 40), seed + 4, 0.4, 0) + smooth([p(20, 72), p(10, 90), p(12, 108)]) + line(p(186, 22), p(188, 23), seed + 5, 0, 0) + smooth([p(198, 28), p(232, 44), p(262, 40)])}
        strokeWidth={1.6}
      />
    ),
  };
}

/** A fort with three walls: host, core, and a worker per task. */
function fort(): Part {
  const cx = 2060;
  const cy = 2620;
  const ring = (rx: number, ry: number, seed: number, c: string): Part => ({
    u: null,
    w: <path d={blob(cx, cy, rx, ry, seed, 16, 0.035)} fill="none" stroke={c} strokeWidth={26} strokeOpacity={0.8} />,
    i: (
      <>
        <path d={blob(cx, cy, rx + 13, ry + 13, seed, 16, 0.035) + blob(cx, cy, rx - 13, ry - 13, seed, 16, 0.035)} strokeWidth={1.5} />
        <path
          d={Array.from({ length: 28 }, (_, k) => {
            const a = (k / 28) * Math.PI * 2;
            return line([cx + Math.cos(a) * (rx - 10), cy + Math.sin(a) * (ry - 10)], [cx + Math.cos(a) * (rx + 10), cy + Math.sin(a) * (ry + 10)], seed + k, 0.5, 0);
          }).join("")}
          strokeWidth={0.9}
          strokeOpacity={0.5}
        />
      </>
    ),
  });
  const huts: Part[] = [-1, 0, 1].map((k) => join(block(cx - 22 + k * 62, cy - 16 + Math.abs(k) * 6, 40, 34, 4500 + k, "#f1e3c2", 0.9), { g: <circle cx={cx - 2 + k * 62} cy={cy + 2 + Math.abs(k) * 6} r={6} fill={C.amber} /> }));
  return join(
    { w: <path d={blob(cx, cy, 400, 262, 4490, 14, 0.06)} fill="#e7c48e" fillOpacity={0.5} /> },
    ring(350, 222, 4400, C.pink),
    ring(236, 148, 4401, "#d9a06a"),
    ring(124, 76, 4402, C.terra),
    ...huts,
    {
      // the gate with its scales: a change gets in only if it beats the noise
      u: <path d={smooth(rect(cx - 30, cy + 196, 60, 62), true, 0)} />,
      w: <Wsh d={wash(rect(cx - 30, cy + 196, 60, 62), 4410, 2, 40)} c="#b9774a" o={0.85} />,
      i: (
        <path
          d={sketch(rect(cx - 30, cy + 196, 60, 62), 4411, true, 1, 2) + smooth([[cx - 14, cy + 258], [cx - 14, cy + 226], [cx, cy + 214], [cx + 14, cy + 226], [cx + 14, cy + 258]]) + line([cx, cy + 196], [cx, cy + 150], 4412, 0.4, 0) + line([cx - 36, cy + 158], [cx + 36, cy + 150], 4413, 0.4, 0) + smooth([[cx - 48, cy + 180], [cx - 36, cy + 190], [cx - 24, cy + 180]]) + smooth([[cx + 24, cy + 172], [cx + 36, cy + 182], [cx + 48, cy + 172]]) + line([cx - 36, cy + 158], [cx - 48, cy + 180], 4414, 0.2, 0) + line([cx - 36, cy + 158], [cx - 24, cy + 180], 4415, 0.2, 0) + line([cx + 36, cy + 150], [cx + 24, cy + 172], 4416, 0.2, 0) + line([cx + 36, cy + 150], [cx + 48, cy + 172], 4417, 0.2, 0)}
          strokeWidth={1.5}
        />
      ),
    },
    person(cx - 78, cy + 262, 58, 4420, C.indigo),
    tree(cx + 420, cy + 120, 50, 4421, "#6d8048", "#9aa66a"),
    tree(cx - 430, cy + 60, 44, 4422, "#6d8048", "#9aa66a"),
  );
}

/** A checkpoint on the caravan road: nothing goes out without a named signature. */
function checkpoint(): Part {
  const x = 1280;
  const base = 2800;
  return join(
    block(x, base - 110, 92, 110, 4600, "#e3c7a0", 0.8),
    {
      u: <path d={smooth([[x - 12, base - 110], [x + 46, base - 150], [x + 104, base - 110]], true, 0)} />,
      w: <Wsh d={wash([[x - 12, base - 110], [x + 46, base - 150], [x + 104, base - 110]], 4601, 2, 50)} c={C.terra} o={0.85} />,
      g: (
        <>
          <path d={wash(rect(x - 150, base - 62, 150, 10), 4602, 1, 40)} fill={C.white} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={x - 140 + k * 36} y={base - 62} width={16} height={10} fill={C.red} />
          ))}
        </>
      ),
      i: <path d={sketch([[x - 12, base - 110], [x + 46, base - 150], [x + 104, base - 110]], 4603, false) + sketch(rect(x - 150, base - 62, 150, 10), 4604, true, 0.5, 1) + line([x - 150, base - 70], [x - 150, base], 4605, 0.6, 0)} strokeWidth={1.5} />,
    },
    win(x + 24, base - 84, 44, 40, 4606, true),
    person(x + 132, base + 2, 64, 4607, C.sea),
  );
}

/** Margin doodles: what I do when I'm not shipping. */
function doodles(): Part {
  const y = 3330;
  return {
    w: (
      <g transform="translate(-700 -2331) scale(1.7)">
        <path d={blob(1010, y - 4, 44, 30, 4700, 9, 0.1)} fill={C.terra} fillOpacity={0.6} />
        <path d={blob(1330, y - 30, 36, 46, 4701, 9, 0.1)} fill={C.sea} fillOpacity={0.5} />
        <path d={wash([[1500, y - 60], [1590, y - 78], [1600, y - 20], [1512, y]], 4702, 2, 40)} fill={C.saffron} fillOpacity={0.6} />
        <path d={blob(1170, y + 14, 60, 8, 4703, 9, 0.2)} fill={C.terra} fillOpacity={0.3} />
      </g>
    ),
    i: (
      <g transform="translate(-700 -2331) scale(1.7)">
        {/* a pot on a fire */}
        <path d={smooth([[966, y - 24], [970, y + 16], [1010, y + 26], [1050, y + 16], [1054, y - 24]]) + line([958, y - 26], [1062, y - 26], 4710, 0.6, 2) + smooth([[990, y - 40], [982, y - 60], [996, y - 78]]) + smooth([[1022, y - 40], [1030, y - 62], [1018, y - 84]]) + line([986, y + 30], [972, y + 44], 4711, 0.3, 0) + line([1034, y + 30], [1048, y + 44], 4712, 0.3, 0)} strokeWidth={1.8} />
        {/* a runner */}
        <path
          d={blob(1178, y - 92, 11, 12, 4720, 8, 0.05) + smooth([[1176, y - 80], [1168, y - 48], [1160, y - 30]]) + smooth([[1160, y - 30], [1184, y - 10], [1176, y + 12]]) + smooth([[1160, y - 30], [1140, y - 14], [1120, y - 20]]) + smooth([[1174, y - 70], [1196, y - 58], [1206, y - 72]]) + smooth([[1174, y - 70], [1152, y - 62], [1146, y - 46]]) + line([1100, y - 70], [1128, y - 70], 4721, 0.4, 0) + line([1092, y - 50], [1124, y - 50], 4722, 0.4, 0)}
          strokeWidth={2}
        />
        {/* headphones */}
        <path d={smooth([[1300, y - 20], [1298, y - 62], [1330, y - 82], [1362, y - 62], [1360, y - 20]]) + sketch(rect(1290, y - 28, 18, 34), 4730, true, 0.5, 1) + sketch(rect(1352, y - 28, 18, 34), 4731, true, 0.5, 1)} strokeWidth={2} />
        {/* a price tag */}
        <path d={sketch([[1500, y - 60], [1590, y - 78], [1600, y - 20], [1512, y]], 4740, true, 0.8, 2) + blob(1518, y - 46, 5, 5, 4741, 7, 0.05) + line([1540, y - 48], [1580, y - 22], 4742, 0.4, 0) + line([1538, y - 30], [1584, y - 52], 4743, 0.4, 0)} strokeWidth={1.8} />
      </g>
    ),
  };
}

/** hushnote: a quiet hut by a pond, listening. */
function hut(): Part {
  const x = 4420;
  const base = 1570;
  return join(
    { w: <Wsh d={blob(4330, 1596, 92, 26, 4800, 10, 0.15)} c={C.sea} o={0.5} /> },
    block(x, base - 110, 150, 110, 4801, "#e6d3b1", 0.75),
    {
      u: <path d={smooth([[x - 18, base - 110], [x + 75, base - 180], [x + 168, base - 110]], true, 0)} />,
      w: <Wsh d={wash([[x - 18, base - 108], [x + 75, base - 180], [x + 168, base - 108]], 4802, 2.5, 60)} c={C.slate} o={0.8} />,
      g: (
        <>
          <circle cx={x + 104} cy={base - 60} r={56} fill="url(#glow)" />
          <circle cx={x + 104} cy={base - 60} r={22} fill={C.amber} />
        </>
      ),
      i: (
        <>
          <path d={sketch([[x - 18, base - 110], [x + 75, base - 180], [x + 168, base - 110]], 4803, false) + blob(x + 104, base - 60, 22, 22, 4804, 9, 0.04) + sketch(rect(x + 22, base - 78, 40, 78), 4805, false, 0.8, 2)} strokeWidth={1.6} />
          {/* sound, as rings on the pond */}
          <path d={blob(4330, 1596, 22, 6, 4806, 9, 0.05) + blob(4330, 1596, 46, 13, 4807, 9, 0.05) + blob(4330, 1596, 72, 20, 4808, 9, 0.05)} strokeWidth={1} strokeOpacity={0.6} />
        </>
      ),
    },
    tree(4600, base + 2, 44, 4809),
  );
}

export function PilaniArt() {
  return (
    <g>
      <Stack parts={[hostel(), mainBuilding(), ...fest(), ...roadside()]} />
      <g className="ink">
        <Lead lod={2} seed={4901} pts={[[1000, 990], [1300, 960], [1540, 1020]]} />
      </g>
    </g>
  );
}

export function DesertArt() {
  return (
    <g>
      <Stack parts={[fort(), camel(330, 2800, 1.5, 4950, C.sea, "#a8734a"), camel(790, 2806, 1.5, 4960, C.red, "#8a5a3c"), checkpoint(), doodles(), tree(180, 2400, 60, 4970, "#6d8048", "#9aa66a"), tree(1480, 2320, 50, 4971, "#6d8048", "#9aa66a"), tree(2560, 3200, 56, 4972, "#6d8048", "#9aa66a")]} />
      <g className="ink">
        <path d={wave(200, 2816, 1400, 4980, 3, 120)} strokeWidth={1.2} strokeOpacity={0.5} />
      </g>
    </g>
  );
}

export function HutArt() {
  return <Stack parts={[hut()]} />;
}

export function PilaniNotes({ onFocus }: { onFocus: (r: Rect) => void }) {
  return (
    <>
      <h2 className="title place l0" style={{ left: 1500, top: 300 }}>
        <button type="button" onClick={() => onFocus(R.pilani)}>
          Pilani
        </button>
        <small>
          <span lang="hi">पिलानी, राजस्थान</span> · where I study and build now
        </small>
      </h2>
      <N x={1520} y={600} w={640} r={-0.5} cls="on-paper">
        I&rsquo;m a computer science student at BITS Pilani (B.E., 2024&ndash;2028). I run the backend infrastructure for our cultural and tech fests through the Department of Visual Media, and I work on the university&rsquo;s own admin systems. Right now I&rsquo;m exploring agentic engineering and MLOps.
      </N>

      <N x={440} y={850} w={560} r={-1} cls="on-paper">
        Since May 2026 I&rsquo;m a <b>CoSTAAn</b> for APOGEE &rsquo;27, our technical fest: 1 of 9 elected from 1,100+ batchmates, coordinating 70+ student bodies, 6,000+ expected attendees, a ₹1.6 Cr+ budget, and a 50-member product and design team.
      </N>

      <h3 className="title sm l0" style={{ left: 330, top: 1268 }}>
        university admin systems
        <small>hostels, welfare, ERP · private</small>
      </h3>
      <N x={330} y={1690} w={420} r={-0.5}>
        I modelled BITS Pilani&rsquo;s official hostel allocation for <b>5,000+ students</b> as a capacity-constrained multiple-knapsack problem. Express.js and MongoDB enforce wing preferences and batch occupancy rules.
      </N>
      <N x={790} y={1700} w={330} r={1} cls="small">
        Now building: the Student Welfare Division portal (React, with a Go API), a student-services ERP and a complaints workflow.
      </N>
      <N x={1330} y={1626} w={0} lod={1} cls="lab nowrap">
        BITS Pilani
      </N>

      <h3 className="title sm l0" style={{ left: 2010, top: 1236 }}>
        BITS fest backend
        <small>Oasis &amp; Apogee · private</small>
      </h3>
      <N x={1660} y={1716} w={440} r={-1} cls="on-paper">
        <span className="num">₹2 Cr+ · 6,000+ people</span>
        One Django backend for registration, payments, QR entry, notifications and food ordering.
      </N>
      <N x={2440} y={1730} w={270} r={1} cls="small">
        TOTP QR entry at the gate: <b>50,000+ requests</b> across 100+ events.
      </N>
      <N x={2440} y={1880} w={280} r={-1} cls="small">
        The food stalls run on a real-time Firestore backend: <b>50,000+ orders</b>.
      </N>
      <N x={1660} y={1930} w={470} r={0.5} cls="small">
        10,000+ transactional emails through Amazon SES and Celery, plus FCM pushes. Docker behind NGINX and Cloudflare, admin only through an IP-restricted SSH tunnel, with Prometheus, Loki, Grafana and Sentry watching.
      </N>

      <N x={640} y={1960} w={520} r={-0.5}>
        <b>The Wall Street Club</b>, senior analyst since Sep 2024. India&rsquo;s oldest undergraduate investment fund. I wired in 5Swans, a Singapore quant firm, over a Redis Streams pipeline for live strategies, built the club&rsquo;s site, its recruitment platform (600+ applications) and an investing tracker, and wrote 7+ theses.
      </N>
      <N x={1262} y={1994} w={0} lod={1} cls="small nowrap">
        to Vitalize →
      </N>
      <N x={640} y={2040} w={0} lod={1} cls="tag far-only nowrap">
        The Wall Street Club
      </N>
      <N x={1660} y={1730} w={0} lod={1} cls="tag far-only nowrap">
        ₹2 Cr+ · 6,000+ people
      </N>
      <N x={330} y={1690} w={0} lod={1} cls="tag far-only nowrap">
        hostels for 5,000+ students
      </N>
      <N x={1000} y={1000} w={0} lod={1} cls="tag far-only nowrap">
        CoSTAAn, APOGEE &rsquo;27
      </N>
      <N x={1340} y={2060} w={300} r={1} cls="small">
        Summer 2026 at <b>Vitalize Healthcare</b>: backend in a NestJS monorepo on a FHIR schema, a UHI node on India&rsquo;s ABDM network, and 20+ screens shipped by orchestrating coding agents.
      </N>
    </>
  );
}

export function DesertNotes({ onFocus }: { onFocus: (r: Rect) => void }) {
  return (
    <>
      <h3 className="title sm l0" style={{ left: 1640, top: 2226 }}>
        <button type="button" onClick={() => onFocus({ x: 1540, y: 2200, w: 1160, h: 1000 })}>
          self-evolving agent harness
        </button>
        <small>a fort with three walls · private</small>
      </h3>
      <N x={2016} y={2560} w={0} lod={1} cls="small nowrap">
        workers
      </N>
      <N x={1880} y={2478} w={0} lod={1} cls="small nowrap">
        sandboxed core
      </N>
      <N x={1760} y={2404} w={0} lod={1} cls="small nowrap">
        host CLI
      </N>
      <N x={1560} y={2920} w={390} r={-1}>
        A fixed agent loop (the kernel) runs an ordered list of small plugins. A proposer model reads past runs and suggests <b>one change at a time</b>.
      </N>
      <N x={1990} y={2930} w={370} r={0.5}>
        The gate keeps a change only if it <b>beats measured noise</b> on paired tasks: same task, same seed. Plugins change every iteration; the kernel only after search plateaus.
      </N>
      <N x={2390} y={2940} w={300} r={-0.5} cls="small">
        Three walls: a host CLI, a sandboxed core, one sandboxed worker per task. The host brokers model and tool calls over JSON lines, with allow-listed egress.
      </N>
      <N x={1570} y={3150} w={640} r={0.5} cls="small">
        A grep test keeps the core from ever naming a domain, tool or language. Search, validation and test are split, and every look at the test set is logged. Runs on Claude or any OpenAI-compatible backend.
      </N>

      <h3 className="title sm l0" style={{ left: 300, top: 2390 }}>
        Openlane
        <small>private</small>
      </h3>
      <N x={300} y={2850} w={400} r={-1}>
        An eligibility-aware job and internship finder on live employer inventories. Solo, and the reason October 2026 is the tallest peak on the range: <b>579 commits</b> that month.
      </N>
      <h3 className="title sm l0" style={{ left: 800, top: 2390 }}>
        DealProof
        <small>
          ContextCon 05 · <a href="https://github.com/rish-kun/contextcon">GitHub</a> · <a href="https://dealproof-web-527967664479.asia-south1.run.app">live app</a>
        </small>
      </h3>
      <N x={770} y={2850} w={470} r={0.5}>
        An agent that screens acquisition targets. It checks a seller&rsquo;s claims against Crustdata and the web into a cited ledger: <i>supported, contradicted, cannot verify, not checked</i>. The final call is deterministic policy, not an LLM&rsquo;s opinion, backed by ~770 pytest tests.
      </N>
      <N x={1270} y={2840} w={260} r={-1} cls="small">
        The barrier: no email to a seller goes out without a named approval, and it sends exactly once.
      </N>

      <N x={220} y={3160} w={640} r={-1} cls="on-paper">
        Outside all this I run and lift, cook, plan trips nobody asked me to plan, dig for new music, and hunt for deals on gadgets and clothes.
      </N>
    </>
  );
}

export function HutNotes() {
  return (
    <>
      <h3 className="title sm l0" style={{ left: 3700, top: 1262 }}>
        hushnote
        <small>
          a quiet hut that listens · <a href="https://github.com/rish-kun/hushnote">GitHub</a>
        </small>
      </h3>
      <N x={3340} y={1390} w={330} r={-1} cls="small">
        A local-first meeting notebook for Apple Silicon Macs. It taps system audio through CoreAudio, no virtual device, and writes numbered CAF takes as it goes, so a crash never leaves a zero-byte recording.
      </N>
      <N x={3700} y={1400} w={300} r={0.5} cls="small">
        Two WhisperKit passes (live, then accuracy-first after Stop), FluidAudio for who said what, SQLite with FTS5 to search.
      </N>
      <N x={4030} y={1392} w={270} r={-0.5} cls="small">
        Summaries can run on a local <code>llama-server</code>. Any claim that can&rsquo;t cite a transcript segment is rejected.
      </N>
    </>
  );
}

const PANS: [string, string][] = [
  ["C++", C.indigo],
  ["Python", C.ochre],
  ["TypeScript", C.sea],
  ["Go", "#7aa39b"],
  ["Rust", C.terra],
  ["Swift", C.red],
  ["SQL", C.plum],
  ["Java", C.wood],
];

export function MarginNotes() {
  return (
    <>
      <div className="postcard l0" style={{ left: 2880, top: 3090, width: 760 }}>
        <p className="pc-k">write to me</p>
        <p className="pc-mail">
          <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
        </p>
        <p className="pc-line">For engineering roles, or just a technical conversation.</p>
        <p className="pc-links">
          <a href="/resume.pdf">Resume (PDF)</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="https://linkedin.com/in/rish-kun">LinkedIn</a>
          <a href="/plain/">Plain view</a>
        </p>
        <span className="pc-stamp" aria-hidden>
          <i />
        </span>
      </div>
      <div className="paintbox l1" style={{ left: 3770, top: 3110, width: 700 }}>
        <p className="pb-k">my paint box</p>
        <ul>
          {PANS.map(([name, c]) => (
            <li key={name}>
              <i style={{ background: c }} />
              {name}
            </li>
          ))}
        </ul>
        <p className="pb-more l2">
          Also on the palette: Django, NestJS, FastAPI, React, Next.js · PostgreSQL, Redis, MongoDB, Celery · Docker, AWS, Cloudflare Workers, Cloud Run, NGINX, GitHub Actions · Prometheus, Grafana, Loki, Sentry
        </p>
      </div>
    </>
  );
}
