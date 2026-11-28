import type { CSSProperties } from "react";
import { ArrowHead, Box, Cyl, CylGradient, Face, Plate, delta, isoPath, pt, type V3 } from "./iso";

/**
 * semantic-cache, drawn as a machine: a prompt becomes a short vector, a
 * gantry sweeps one contiguous slab of stored vectors eight lanes at a time,
 * a close match sends the answer straight back, a miss goes on to the LLM.
 * The heap at the far end decides what falls off when memory is full, and the
 * platter in front is the checksummed snapshot.
 */

const CELL = 18;
const LANES_WIDE = 8;
const VECTOR_ROWS = 4;
const SLAB = { x: 12, y: 12, z: 10, w: 792, d: CELL * LANES_WIDE, h: 14 };
const MATCH = 3; // index of the vector that matches
const GANTRY_X = 170;
const EMBEDDING = [16, 30, 10, 24, 36, 14, 28, 20];

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

export default function CacheArt() {
  const sweepFrom = delta(-130, 0);
  const sweepTo = delta(330, 0);
  const sweep = css({
    "--sx0": `${sweepFrom.x}px`,
    "--sy0": `${sweepFrom.y}px`,
    "--sx1": `${sweepTo.x}px`,
    "--sy1": `${sweepTo.y}px`,
  });
  const top = SLAB.z + SLAB.h;
  const matchX = SLAB.x + MATCH * VECTOR_ROWS * CELL;
  const matchW = VECTOR_ROWS * CELL;
  const at = (x: number, y: number, z = 0) => {
    const [sx, sy] = pt(x, y, z);
    return { x: Math.round(sx), y: Math.round(sy) };
  };

  const hitPath: V3[] = [[matchX + 54, 180, 0], [matchX + 54, 372, 0], [-96, 372, 0], [-96, 322, 0]];
  const missPath: V3[] = [[372, 180, 0], [372, 338, 0], [990, 338, 0]];
  const queryPath: V3[] = [[226, 281, 0], [matchX + 26, 281, 0], [matchX + 26, 186, 0]];

  return (
    <svg
      viewBox="-500 -230 1200 900"
      className="ill"
      role="img"
      aria-labelledby="cache-art-title cache-art-desc"
    >
      <title id="cache-art-title">How semantic-cache answers a prompt</title>
      <desc id="cache-art-desc">
        A prompt is checked for an exact match, then turned into an embedding. A scan head sweeps
        one contiguous block of stored vectors eight values at a time. A close match returns the
        cached answer; a miss goes to the LLM and is stored. A priority heap evicts entries when
        the memory budget is full, and the cache is saved as a checksummed snapshot.
      </desc>
      <defs>
        <CylGradient tone="ink" />
        <filter id="cache-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Stage */}
      <g className="rise" style={css({ "--i": 0 })}>
        <Box x={-196} y={-70} z={-14} w={1160} d={510} h={14} tone="floor" />
      </g>

      {/* Back leg of the gantry sits behind the slab */}
      <g className="rise" style={css({ "--i": 6 })}>
        <g className="sweep" style={sweep}>
          <Box x={GANTRY_X} y={-16} w={10} d={10} h={62} tone="ink" />
        </g>
      </g>

      {/* Memory tray and the contiguous slab of vectors */}
      <g className="rise" style={css({ "--i": 1 })}>
        <Plate x={10} y={20} w={830} d={176} fill="var(--shadow)" opacity={0.6} />
        <Box x={0} y={0} w={830} d={168} h={10} tone="ink" />
        <Face plane="left" at={[0, 168, 10]}>
          <rect x="14" y="3" width="250" height="4" rx="2" style={{ fill: "var(--screen-line)" }} />
          <rect x="14" y="3" width="196" height="4" rx="2" style={{ fill: "var(--yellow-t)" }} />
        </Face>
      </g>
      <g className="rise" style={css({ "--i": 2 })}>
        <Box {...SLAB} tone="paper" />
        <Face plane="top" at={[SLAB.x, SLAB.y, top]}>
          {Array.from({ length: 11 }, (_, v) =>
            v % 2 === 1 ? (
              <rect key={v} x={v * matchW} y="0" width={matchW} height={SLAB.d} style={{ fill: "var(--paper-l)" }} opacity="0.75" />
            ) : null
          )}
          {Array.from({ length: 44 }, (_, r) => (
            <line
              key={r}
              x1={r * CELL}
              x2={r * CELL}
              y1="0"
              y2={SLAB.d}
              strokeWidth={r % VECTOR_ROWS === 0 ? 1.6 : 0.7}
              style={{ stroke: "var(--paper-r)" }}
            />
          ))}
          {Array.from({ length: LANES_WIDE - 1 }, (_, l) => (
            <line key={l} x1="0" x2={SLAB.w} y1={(l + 1) * CELL} y2={(l + 1) * CELL} strokeWidth="0.7" style={{ stroke: "var(--paper-r)" }} />
          ))}
        </Face>
      </g>

      {/* The matching vector, lifted out of the slab */}
      <g className="rise" style={css({ "--i": 7 })}>
        <Box x={matchX} y={SLAB.y} z={top} w={matchW} d={SLAB.d} h={12} tone="teal" />
        <Face plane="top" at={[matchX, SLAB.y, top + 12]}>
          {[1, 2, 3].map((r) => (
            <line key={r} x1={r * CELL} x2={r * CELL} y1="0" y2={SLAB.d} strokeWidth="0.8" style={{ stroke: "var(--teal-r)" }} />
          ))}
          {Array.from({ length: LANES_WIDE - 1 }, (_, l) => (
            <line key={l} x1="0" x2={matchW} y1={(l + 1) * CELL} y2={(l + 1) * CELL} strokeWidth="0.8" style={{ stroke: "var(--teal-r)" }} />
          ))}
        </Face>
      </g>

      {/* Eviction heap at the cold end */}
      <g className="rise" style={css({ "--i": 3 })}>
        <Plate x={-96} y={36} w={40} d={108} fill="var(--shadow)" opacity={0.6} />
        {[38, 72, 106].map((y) => (
          <Box key={y} x={-100} y={y} w={28} d={28} h={26} tone="paper" />
        ))}
        {[55, 89].map((y) => (
          <Box key={y} x={-100} y={y} z={28} w={28} d={28} h={26} tone="paper" />
        ))}
        <Box x={-100} y={72} z={56} w={28} d={28} h={26} tone="orange" />
        <path
          className="flow"
          d={`M${at(-86, 86, 96).x},${at(-86, 86, 96).y} q-52,-46 -108,6`}
          fill="none"
          strokeWidth="2.5"
          strokeDasharray="2 10"
          strokeLinecap="round"
          style={{ stroke: "var(--orange-l)" }}
        />
        <g className="bob">
          <g opacity="0.55" transform={`rotate(-18 ${at(-225, 80, 40).x} ${at(-225, 80, 40).y})`}>
            <Box x={-240} y={66} z={30} w={28} d={28} h={26} tone="orange" />
          </g>
        </g>
      </g>

      {/* Snapshot platter */}
      <g className="rise" style={css({ "--i": 4 })}>
        <path d={isoPath([[450, 176, 0], [450, 200, 0]], 0)} fill="none" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" style={{ stroke: "var(--route)" }} />
        <ellipse cx={at(458, 244).x} cy={at(458, 244).y} rx="66" ry="34" style={{ fill: "var(--shadow)" }} filter="url(#cache-soft)" />
        {[0, 1, 2].map((n) => (
          <Cyl key={n} x={450} y={236} z={n * 13} r={44} h={9} tone="ink" />
        ))}
        <ellipse cx={at(450, 236, 35).x} cy={at(450, 236, 35).y} rx="20" ry="11.5" style={{ fill: "var(--teal-l)" }} />
        <path
          d={`M${at(450, 236, 35).x - 8},${at(450, 236, 35).y} l5.5,4.5 l10,-9`}
          fill="none"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: "var(--paper-t)" }}
        />
      </g>

      {/* Routes on the floor */}
      <g className="rise" style={css({ "--i": 5 })}>
        <path d={isoPath(hitPath, 22)} fill="none" strokeWidth="5" strokeLinecap="round" style={{ stroke: "var(--teal-l)" }} />
        <path className="flow" d={isoPath(hitPath, 22)} fill="none" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" style={{ stroke: "var(--paper-t)" }} />
        <ArrowHead from={hitPath[2]} to={hitPath[3]} size={15} style={{ stroke: "var(--teal-l)", strokeWidth: 5 }} />

        <path className="flow" d={isoPath(missPath, 22)} fill="none" strokeWidth="4" strokeDasharray="12 12" strokeLinecap="round" style={{ stroke: "var(--orange-l)" }} />

        <path d={isoPath([[-36, 281, 0], [-8, 281, 0]], 0)} fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--route)" }} />
        <path d={isoPath([[62, 281, 0], [84, 281, 0]], 0)} fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--route)" }} />
        <path d={isoPath(queryPath, 22)} fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--route)" }} />
        <ArrowHead from={queryPath[1]} to={queryPath[2]} size={13} style={{ stroke: "var(--route)", strokeWidth: 4 }} />
      </g>

      {/* Exact-match table */}
      <g className="rise" style={css({ "--i": 8 })}>
        <Plate x={2} y={268} w={62} d={50} fill="var(--shadow)" opacity={0.6} />
        <Box x={-4} y={256} w={60} d={50} h={24} tone="paper" />
        <Face plane="top" at={[-4, 256, 24]}>
          <text x="30" y="35" textAnchor="middle" style={{ fill: "var(--ink-l)", fontSize: 30, fontWeight: 700, fontFamily: "var(--font-mono), monospace" }}>
            #
          </text>
        </Face>
        <Face plane="left" at={[-4, 306, 24]}>
          {[5, 11, 17].map((v) => (
            <line key={v} x1="6" x2="54" y1={v} y2={v} strokeWidth="1.6" style={{ stroke: "var(--paper-r)" }} />
          ))}
        </Face>
      </g>

      {/* The prompt as a vector */}
      <g className="rise" style={css({ "--i": 9 })}>
        <Plate x={94} y={278} w={150} d={22} fill="var(--shadow)" opacity={0.6} />
        {EMBEDDING.map((h, n) => (
          <Box key={n} x={90 + n * CELL} y={272} w={14} d={18} h={h} tone={n % 3 === 1 ? "teal" : "yellow"} />
        ))}
      </g>

      {/* The prompt */}
      <g className="rise" style={css({ "--i": 10 })}>
        <ellipse cx={at(-104, 292).x} cy={at(-104, 292).y} rx="56" ry="20" style={{ fill: "var(--shadow)" }} filter="url(#cache-soft)" />
        <g className="bob">
          <Box x={-162} y={276} z={26} w={116} d={8} h={80} tone="paper" />
          <Face plane="left" at={[-162, 284, 106]}>
            <rect x="9" y="10" width="26" height="6" rx="3" style={{ fill: "var(--orange-l)" }} />
            <text x="9" y="34" className="ill-code" style={{ fill: "var(--ink-l)", fontSize: 10 }}>
              sort a list
            </text>
            <text x="9" y="47" className="ill-code" style={{ fill: "var(--ink-l)", fontSize: 10 }}>
              in Python
            </text>
            <rect x="9" y="58" width="72" height="4" rx="2" style={{ fill: "var(--paper-r)" }} />
            <rect x="9" y="67" width="48" height="4" rx="2" style={{ fill: "var(--paper-r)" }} />
          </Face>
        </g>
      </g>

      {/* Scan gantry */}
      <g className="rise" style={css({ "--i": 6 })}>
        <g className="sweep" style={sweep}>
          <Plate x={GANTRY_X - 4} y={SLAB.y} z={top + 0.4} w={18} d={SLAB.d} fill="var(--yellow-t)" opacity={0.85} />
          <polygon
            points={[pt(GANTRY_X + 5, SLAB.y, 50), pt(GANTRY_X + 5, SLAB.y + SLAB.d, 50), pt(GANTRY_X + 5, SLAB.y + SLAB.d, top), pt(GANTRY_X + 5, SLAB.y, top)]
              .map((p) => p.join(","))
              .join(" ")}
            style={{ fill: "var(--yellow-t)" }}
            opacity="0.4"
          />
          {Array.from({ length: LANES_WIDE }, (_, l) => (
            <Box key={l} x={GANTRY_X} y={SLAB.y + l * CELL + 4} z={50} w={10} d={10} h={12} tone="yellow" />
          ))}
          <Box x={GANTRY_X} y={174} w={10} d={10} h={62} tone="ink" />
          <Box x={GANTRY_X - 3} y={-20} z={62} w={16} d={208} h={11} tone="ink" />
        </g>
      </g>

      {/* Annotations */}
      <g className="rise ill-notes" style={css({ "--i": 12 })} aria-hidden>
        <text y={at(GANTRY_X, -20, 73).y - 66} textAnchor="end" className="ill-label">
          <tspan x="235">8-wide SIMD scan:</tspan>
          <tspan x="235" dy="1.25em">100,000 × 768-d</tspan>
          <tspan x="235" dy="1.25em">in ~10.9 ms</tspan>
        </text>
        <text x={at(-104, 292, 110).x} y={at(-104, 292, 110).y - 34} textAnchor="middle" className="ill-label">
          prompt
        </text>
        <text x={at(26, 306).x - 6} y={at(26, 306).y + 30} textAnchor="middle" className="ill-label">
          exact?
        </text>
        <Face plane="top" at={[92, 298, 0]}>
          <text x="0" y="13" className="ill-label">
            embedding
          </text>
        </Face>
        <text y="382" textAnchor="middle" className="ill-label">
          <tspan x="-150">hit: answered</tspan>
          <tspan x="-150" dy="1.25em">from memory</tspan>
        </text>
        <text x="240" y="502" textAnchor="end" className="ill-label">
          miss: ask the LLM
        </text>
        <text x={at(-86, 86, 96).x - 44} y={at(-86, 86, 96).y - 56} textAnchor="middle" className="ill-label">
          GDS eviction
        </text>
        <Face plane="top" at={[420, 292, 0]}>
          <text x="0" y="13" className="ill-label">
            CRC-32 snapshot
          </text>
        </Face>
        <Face plane="top" at={[14, 174, 0]}>
          <text x="0" y="13" className="ill-label">
            memory budget
          </text>
        </Face>
      </g>
    </svg>
  );
}
