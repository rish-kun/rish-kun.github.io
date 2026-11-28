import { C, Lead, N, Stack, Wsh, blob, block, boat, crate, hatch, join, laptop, line, person, rect, rng, sketch, smooth, wash, wave, win, type Part } from "../Paint";
import type { P } from "../kit";
import { R, type Rect } from "../stops";

const QUAY = 2780;
const ROOMS = [2150, 2370, 2590];

/** A cutaway room: someone at a laptop under a lamp. The transcripts never leave this box. */
function room(top: number, k: number): Part {
  const x = 4960;
  const w = 330;
  const h = 172;
  const base = top + h;
  const coats = [C.sea, C.plum, C.terra];
  return join(
    block(x, top, w, h, 1000 + k, ["#e9cfa6", "#e3c7b4", "#dccba8"][k], 0.6),
    {
      u: <path d={smooth([[x - 14, top], [x + w / 2, top - 44], [x + w + 14, top]], true, 0)} />,
      w: <Wsh d={wash([[x - 14, top + 2], [x + w / 2, top - 44], [x + w + 14, top + 2]], 1010 + k, 2.5, 80)} c={k === 1 ? "#6b4a52" : C.slate} o={0.75} />,
      g: (
        <>
          <circle cx={x + 196} cy={top + 62} r={70} fill="url(#glow)" />
          <path d={smooth([[x + 184, top + 50], [x + 208, top + 50], [x + 202, top + 34], [x + 190, top + 34]], true, 0)} fill={C.amber} />
        </>
      ),
      i: (
        <>
          <path d={sketch([[x - 14, top], [x + w / 2, top - 44], [x + w + 14, top]], 1020 + k, false)} />
          {/* desk, lamp, floor */}
          <path
            d={
              line([x + 120, base - 62], [x + 290, base - 62], 1030 + k, 0.8, 2) +
              line([x + 134, base - 62], [x + 134, base], 1031 + k, 0.6, 0) +
              line([x + 278, base - 62], [x + 278, base], 1032 + k, 0.6, 0) +
              line([x + 196, top + 2], [x + 196, top + 34], 1033 + k, 0.4, 0) +
              sketch([[x + 184, top + 50], [x + 208, top + 50], [x + 202, top + 34], [x + 190, top + 34]], 1034 + k, true, 0.5, 1)
            }
            strokeWidth={1.6}
          />
          <path d={hatch(x + 8, base - 30, 96, 26, 1040 + k, 10)} strokeWidth={1} strokeOpacity={0.4} />
        </>
      ),
    },
    win(x + 24, top + 34, 62, 58, 1050 + k, false),
    person(x + 150, base, 96, 1060 + k, coats[k], true),
    laptop(x + 196, base - 64, 62, 1070 + k),
  );
}

function hall(): Part {
  const x = 5640;
  const w = 620;
  const top = 2440;
  const ridge = 2300;
  const outline: P[] = [
    [x, QUAY],
    [x, top],
    [x + w / 2, ridge],
    [x + w, top],
    [x + w, QUAY],
  ];
  const roof: P[] = [
    [x - 26, top + 10],
    [x + w / 2, ridge - 14],
    [x + w + 26, top + 10],
    [x + w, top + 14],
    [x + w / 2, ridge + 16],
    [x, top + 14],
  ];
  const r = rng(1101);
  const spines = Array.from({ length: 44 }, (_, k) => {
    const sx = x + 318 + (k % 22) * 12.4;
    const sy = k < 22 ? 2476 : 2548;
    const h = 44 + r() * 14;
    return <rect key={k} x={sx} y={sy + 58 - h} width={9.4} height={h} fill={[C.indigo, C.sea, C.brick, C.ochre, C.plum, C.green][Math.floor(r() * 6)]} fillOpacity={0.9} />;
  });
  return join(
    {
      u: <path d={smooth(outline, true, 0)} />,
      w: (
        <>
          <Wsh d={wash(outline, 1102, 4, 90)} c="#e6cda4" o={0.7} />
          <path d={wash(rect(x + 8, 2622, w - 16, QUAY - 2626), 1103, 3, 90)} fill={C.wood} fillOpacity={0.3} />
          <Wsh d={wash(roof, 1104, 3, 90)} c={C.brick} o={0.8} />
          <path d={wash([[x + w * 0.62, top], [x + w, top], [x + w, QUAY], [x + w * 0.7, QUAY]], 1105, 3, 90)} fill={C.indigo} fillOpacity={0.14} />
        </>
      ),
      g: (
        <>
          <circle cx={x + 150} cy={2650} r={130} fill="url(#glow)" />
          <circle cx={x + w / 2} cy={2380} r={28} fill={C.white} />
          {spines}
          {/* the counter */}
          <path d={wash(rect(x + 60, 2706, 220, 74), 1106, 2, 60)} fill="#a8734a" />
          {/* the mail slot */}
          <rect x={x - 5} y={2676} width={12} height={34} fill={C.ink} />
        </>
      ),
      i: (
        <>
          <path d={sketch(outline, 1107, false, 1.8, 5) + sketch(roof, 1108, true, 1.4, 4)} strokeWidth={2.4} />
          <path
            d={
              // loft floor, shelves, stairs
              line([x + 4, 2622], [x + w - 4, 2622], 1109, 1.2, 0) +
              sketch(rect(x + 310, 2470, 284, 66), 1110, true, 1, 3) +
              sketch(rect(x + 310, 2542, 284, 66), 1111, true, 1, 3) +
              sketch(rect(x + 60, 2706, 220, 74), 1112, true, 1, 3) +
              line([x + 60, 2722], [x + 280, 2722], 1113, 0.6, 0) +
              blob(x + w / 2, 2380, 28, 28, 1114, 9, 0.04) +
              line([x + w / 2, 2380], [x + w / 2, 2362], 1115, 0.2, 0) +
              line([x + w / 2, 2380], [x + w / 2 + 13, 2386], 1116, 0.2, 0) +
              // a door on the right
              sketch(rect(x + 470, 2664, 84, 116), 1117, false, 1, 2)
            }
            strokeWidth={1.6}
          />
          <path d={[0, 1, 2, 3, 4].map((k) => line([x + 290 - k * 4, 2622 + k * 1], [x + 290, 2622], 1, 0, 0)).join("") + hatch(x + 470, 2664, 84, 116, 1118, 12)} strokeWidth={1} strokeOpacity={0.45} />
        </>
      ),
    },
    person(x + 330, QUAY, 86, 1120, C.indigo),
    person(x + 392, 2620, 70, 1121, C.terra),
  );
}

function gate(): Part {
  const x = 5440;
  return join(
    block(x, QUAY - 150, 92, 150, 1200, "#d8bfa0", 0.7),
    {
      u: <path d={smooth([[x - 12, QUAY - 150], [x + 46, QUAY - 196], [x + 104, QUAY - 150]], true, 0)} />,
      w: <Wsh d={wash([[x - 12, QUAY - 148], [x + 46, QUAY - 196], [x + 104, QUAY - 148]], 1201, 2, 60)} c={C.sea} o={0.8} />,
      g: (
        <>
          <path d={wash(rect(x + 100, QUAY - 74, 96, 10), 1202, 1, 30)} fill={C.white} />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={x + 108 + k * 30} y={QUAY - 74} width={14} height={10} fill={C.red} />
          ))}
        </>
      ),
      i: (
        <path
          d={sketch([[x - 12, QUAY - 150], [x + 46, QUAY - 196], [x + 104, QUAY - 150]], 1203, false) + sketch(rect(x + 100, QUAY - 74, 96, 10), 1204, true, 0.6, 1) + line([x + 196, QUAY - 80], [x + 196, QUAY], 1205, 0.6, 0)}
          strokeWidth={1.6}
        />
      ),
    },
    win(x + 22, QUAY - 116, 48, 46, 1206, true),
    person(x + 46, QUAY - 70, 60, 1207, C.red, true),
  );
}

function board(): Part {
  const x = 6300;
  const y = 2590;
  const bars = [44, 78, 30, 62, 92, 50];
  return join(
    {
      u: <path d={smooth(rect(x, y, 176, 124), true, 0)} />,
      w: <Wsh d={wash(rect(x + 2, y + 2, 174, 122), 1300, 2, 60)} c="#f1e3c2" o={0.9} />,
      g: (
        <>
          {bars.map((h, k) => (
            <rect key={k} x={x + 18 + k * 25} y={y + 108 - h} width={16} height={h} fill={[C.sea, C.terra, C.ochre, C.plum, C.sea, C.terra][k]} fillOpacity={0.9} />
          ))}
        </>
      ),
      i: (
        <path
          d={sketch(rect(x, y, 176, 124), 1301, true, 1.2, 4) + line([x + 12, y + 110], [x + 168, y + 110], 1302, 0.5, 0) + line([x + 24, y + 124], [x + 20, QUAY], 1303, 0.8, 0) + line([x + 152, y + 124], [x + 156, QUAY], 1304, 0.8, 0)}
          strokeWidth={1.8}
        />
      ),
    },
    person(x + 62, QUAY + 4, 62, 1305, C.plum),
    person(x + 104, QUAY + 4, 56, 1306, C.sea),
  );
}

function crane(): Part {
  const x = 6790;
  return {
    w: <Wsh d={wash([[x - 12, QUAY], [x + 4, 2420], [x + 30, 2420], [x + 46, QUAY]], 1400, 2, 80)} c={C.red} o={0.5} />,
    i: (
      <path
        d={
          line([x - 12, QUAY], [x + 6, 2420], 1401, 1, 0) +
          line([x + 46, QUAY], [x + 28, 2420], 1402, 1, 0) +
          [0, 1, 2, 3, 4, 5].map((k) => line([x - 10 + k * 3, QUAY - k * 60], [x + 42 - k * 3, QUAY - (k + 1) * 60], 1410 + k, 0.5, 0) + line([x + 44 - k * 3, QUAY - k * 60], [x - 8 + k * 3, QUAY - (k + 1) * 60], 1420 + k, 0.5, 0)).join("") +
          line([x + 70, 2452], [x - 250, 2400], 1430, 1.2, 0) +
          line([x + 17, 2372], [x - 250, 2400], 1431, 0.6, 0) +
          line([x + 17, 2372], [x + 70, 2452], 1432, 0.6, 0) +
          line([x + 17, 2420], [x + 17, 2372], 1433, 0.6, 0) +
          line([x - 190, 2410], [x - 190, 2610], 1434, 0.3, 0)
        }
        strokeWidth={1.5}
      />
    ),
  };
}

function quay(): Part {
  return {
    u: <path d={smooth(rect(4930, QUAY, 1940, 30), true, 0)} />,
    w: <Wsh d={wash(rect(4926, QUAY + 2, 1944, 30), 1500, 3, 140)} c="#8a7f84" o={0.75} />,
    i: (
      <>
        <path d={line([4926, QUAY], [6870, QUAY], 1501, 1.4, 0) + line([4930, QUAY + 31], [6870, QUAY + 31], 1502, 1.4, 0)} />
        <path d={Array.from({ length: 28 }, (_, k) => line([5000 + k * 68, QUAY + 4], [5000 + k * 68, QUAY + 28], 1510 + k, 0.4, 0)).join("")} strokeWidth={1} strokeOpacity={0.5} />
        {/* the line nothing else crosses */}
        <path d={line([5372, 2120], [5368, QUAY - 4], 1520, 3, 0)} stroke={C.red} strokeWidth={4} strokeDasharray="16 13" strokeOpacity={0.95} />
      </>
    ),
  };
}

export const SLIP_PATHS = ROOMS.map((top, k) => `M ${5240} ${top + 96} C ${5320} ${top + 10 - k * 20}, ${5400} ${2560 - k * 30}, ${5488} ${2664} S ${5600} ${2690}, ${5642} ${2692}`);

export function TrackerArt() {
  return (
    <g>
      <Stack parts={[crane(), quay(), ...ROOMS.map(room), gate(), hall(), board(), ...[0, 1, 2, 3].map((k) => crate(6516 + k * 62, QUAY - (k === 1 ? 0 : 0), 54, 1600 + k, k % 2 ? "#a8734a" : C.wood)), crate(6548, QUAY - 43, 54, 1606, "#b98456")]} />
      <Stack
        parts={[
          boat(6480, 2924, 330, 1700, C.sea, C.white),
          boat(6000, 3050, 220, 1701, "#7a6a66", "#e6dcc8"),
          boat(5080, 3180, 170, 1702, C.brick, C.white),
          boat(6260, 3290, 200, 1703, C.indigo, C.white),
          { i: <path d={wave(5940, 3070, 340, 1710, 2, 30) + wave(6440, 2946, 420, 1711, 2, 30) + wave(5040, 3196, 240, 1712, 2, 30)} strokeWidth={1.2} strokeOpacity={0.5} stroke={C.white} /> },
        ]}
      />
      {/* dotted flight paths of the slips */}
      <g className="ink l1">
        {SLIP_PATHS.map((d, k) => (
          <path key={k} d={d} strokeWidth={1.6} strokeDasharray="3 10" strokeOpacity={0.7} />
        ))}
      </g>
      <g className="ink">
        <Lead lod={2} seed={1801} pts={[[5610, 2300], [5570, 2420], [5500, 2570]]} />
        <Lead lod={2} seed={1802} pts={[[6520, 2470], [6440, 2530], [6400, 2580]]} />
        <Lead lod={2} seed={1803} pts={[[5930, 3170], [5980, 3130], [6030, 3084]]} />
      </g>
    </g>
  );
}

export function TrackerNotes({ onFocus }: { onFocus: (r: Rect) => void }) {
  return (
    <>
      <h2 className="title l0" style={{ left: 5650, top: 2030 }}>
        <button type="button" onClick={() => onFocus(R.tracker)}>
          claude-tracker
        </button>
        <small>counting a team&rsquo;s Claude Code usage without reading anyone&rsquo;s prompts</small>
      </h2>

      {SLIP_PATHS.flatMap((d, k) =>
        [0, 1].map((j) => (
          <span key={`${k}${j}`} className="slip l1" aria-hidden style={{ offsetPath: `path("${d}")`, animationDelay: `${-(k * 2.3 + j * 3.5)}s` }}>
            ≡
          </span>
        )),
      )}

      <N x={4950} y={2020} w={400} r={-1.5} cls="on-paper small">
        Every laptop runs <code>cctrack</code>, a standalone Rust CLI. It parses the Claude Code session transcripts right here, on the machine.
      </N>
      <N x={5392} y={2140} w={236} r={1.5} cls="on-paper small">
        <b>Only counts cross this line</b>: tokens, models, speed, session metadata. Prompts, responses and file contents never leave.
      </N>
      <N x={4960} y={2840} w={540} r={-1} cls="on-sea">
        The gatehouse is a Claude Code plugin (hooks and a skill). No active login, no session; after every turn it sends the slip. Sign-in is Google OAuth, limited to the Workspace domains or emails I allow.
      </N>
      <N x={4960} y={2076} w={0} lod={1} cls="tag far-only nowrap">
        Rust CLI on every laptop
      </N>
      <N x={5180} y={2830} w={0} lod={1} cls="tag far-only nowrap">
        only counts cross the line
      </N>
      <N x={5700} y={2836} w={0} lod={1} cls="tag far-only nowrap">
        Go API + Postgres
      </N>
      <N x={6420} y={2836} w={0} lod={1} cls="tag far-only nowrap">
        4 checksummed binaries
      </N>
      <N x={5560} y={2836} w={500} r={0.5} cls="on-sea">
        Inside: a Go API at the counter and Neon Postgres on the shelves. Shared CLIProxyAPI account pools work locally or over Tailscale, each device with its own key.
      </N>
      <N x={5500} y={3110} w={430} r={-1.5} cls="on-sea">
        An old CLI gets a <b>426 Upgrade Required</b> and waits offshore, holding its usage locally until it&rsquo;s updated.
      </N>
      <N x={6300} y={2262} w={540} lod={1} cls="big">
        <a href="https://github.com/rish-kun/claude-tracker">GitHub</a> &nbsp;·&nbsp; <a href="https://claude-tracker-inky.vercel.app">live dashboard</a>
        <span className="tiny"> &nbsp;2026</span>
      </N>
      <N x={6500} y={2318} w={340} r={-1} cls="on-paper small">
        A React dashboard shows who used what. I approve and revoke device keys from it, and revoking a token is instant.
      </N>
      <N x={6330} y={3040} w={500} r={1} cls="on-sea">
        <span className="num">4 binaries</span>
        per release, macOS and Linux musl, each with a SHA-256 checksum. CI tests all four components on every push: Go against Postgres 17, <code>cargo test --locked</code>, Vitest, and the plugin&rsquo;s own tests.
      </N>
    </>
  );
}
