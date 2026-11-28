import type { CSSProperties } from "react";
import { ArrowHead, Box, Cyl, CylGradient, Face, Plate, delta, isoPath, pt, type Tone } from "./iso";

/**
 * claude-tracker, drawn as a place: laptops at the front keep their
 * transcripts, small counts travel up the lanes, pass the API gate (one lane
 * is held: its device key was revoked), collect in Postgres and light up the
 * team dashboard at the back.
 */

const LANES = [70, 220, 370, 520, 670];
const HELD = 2;
const TOKEN_TONES: Tone[] = ["blue", "yellow", "orange"];

// Bar heights on the dashboard, in face units. Fixed so the build is stable.
const BARS = [
  [92, 58, 30], [64, 104, 44], [118, 76, 52], [48, 66, 96], [84, 122, 60], [70, 40, 88],
  [106, 90, 34], [56, 78, 110], [96, 62, 48], [74, 114, 66], [60, 86, 40], [112, 54, 72],
  [80, 98, 58], [66, 72, 102],
];

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

function Laptop({ x, i }: { x: number; i: number }) {
  return (
    <g className="rise" style={css({ "--i": 6 + i })}>
      <Plate x={x - 46} y={452} w={112} d={64} fill="var(--shadow)" opacity={0.5} />
      <Box x={x - 52} y={436} w={104} d={64} h={6} tone="paper" />
      <Face plane="top" at={[x - 52, 436, 6]}>
        <rect x="8" y="8" width="88" height="30" rx="2" style={{ fill: "var(--paper-l)" }} />
        {[14, 21, 28].map((v) => (
          <line key={v} x1="12" x2="92" y1={v} y2={v} strokeWidth="1.2" strokeDasharray="5 2.5" style={{ stroke: "var(--paper-r)" }} />
        ))}
        <rect x="37" y="43" width="30" height="15" rx="2" style={{ fill: "var(--paper-l)" }} />
      </Face>
      <Box x={x - 52} y={430} z={6} w={104} d={6} h={70} tone="paper" />
      <Face plane="left" at={[x - 52, 436, 76]}>
        <rect x="5" y="5" width="94" height="60" rx="2" style={{ fill: "var(--screen)" }} />
        <text x="11" y="18" className="ill-code" style={{ fill: "var(--teal-t)" }}>
          $ cctrack
        </text>
        <rect x="11" y="25" width="50" height="3.5" rx="1.75" style={{ fill: "var(--screen-line)" }} />
        <rect x="11" y="33" width="68" height="3.5" rx="1.75" style={{ fill: "var(--screen-line)" }} />
        <rect x="11" y="41" width="38" height="3.5" rx="1.75" style={{ fill: "var(--screen-line)" }} />
        <rect x="11" y="52" width="7" height="7" style={{ fill: "var(--blue-t)" }} />
        <rect x="21" y="52" width="7" height="7" style={{ fill: "var(--yellow-t)" }} />
        <rect x="31" y="52" width="7" height="7" style={{ fill: "var(--orange-t)" }} />
      </Face>
    </g>
  );
}

function Transcripts({ x, i }: { x: number; i: number }) {
  return (
    <g className="rise" style={css({ "--i": 9 + i })}>
      <Plate x={x + 66} y={468} w={38} d={46} fill="var(--shadow)" opacity={0.5} />
      {[0, 1, 2].map((n) => (
        <Box key={n} x={x + 62 + n * 2} y={460 - n * 2} z={n * 4} w={34} d={44} h={3} tone="paper" />
      ))}
      <Face plane="top" at={[x + 66, 456, 11]}>
        {[8, 15, 22, 29].map((v, n) => (
          <line key={v} x1="5" x2={n === 3 ? 18 : 29} y1={v} y2={v} strokeWidth="1.6" style={{ stroke: "var(--paper-r)" }} />
        ))}
      </Face>
      {/* A padlock resting on the pile: these never leave the machine. */}
      <Face plane="left" at={[x + 73, 486, 37]}>
        <path d="M4 12 V8 a5 5 0 0 1 10 0 V12" fill="none" strokeWidth="3" style={{ stroke: "var(--ink-l)" }} />
        <rect x="0" y="11" width="18" height="15" rx="3" style={{ fill: "var(--orange-l)" }} />
        <circle cx="9" cy="18.5" r="2.2" style={{ fill: "var(--ink-l)" }} />
      </Face>
    </g>
  );
}

function Token({ x, y, tone, style, className }: { x: number; y: number; tone: Tone; style: CSSProperties; className: string }) {
  return (
    <g className={className} style={style}>
      <Box x={x - 5} y={y - 5} z={1} w={10} d={10} h={10} tone={tone} />
    </g>
  );
}

export default function TrackerArt() {
  const front = delta(0, -150);
  const back = delta(0, -104);
  const bus = delta(-780, 0);
  const label = (x: number, y: number, z = 0) => {
    const [sx, sy] = pt(x, y, z);
    return { x: Math.round(sx), y: Math.round(sy) };
  };

  return (
    <svg
      viewBox="-500 -250 1200 900"
      className="ill"
      role="img"
      aria-labelledby="tracker-art-title tracker-art-desc"
    >
      <title id="tracker-art-title">How claude-tracker moves usage data</title>
      <desc id="tracker-art-desc">
        Laptops keep their session transcripts locally. The cctrack CLI sends only usage counts
        through a Go API that checks device keys, into Postgres, and on to a shared team dashboard.
        One device with a revoked key is held at the gate.
      </desc>
      <defs>
        <CylGradient tone="blue" />
        <filter id="tracker-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Stage */}
      <g className="rise" style={css({ "--i": 0 })}>
        <Box x={-60} y={-24} z={-14} w={980} d={560} h={14} tone="floor" />
      </g>

      {/* Dashboard wall */}
      <g className="rise" style={css({ "--i": 1 })}>
        <Box x={-30} y={0} w={950} d={14} h={226} tone="ink" />
        <Face plane="left" at={[-30, 14, 226]}>
          <rect x="10" y="10" width="930" height="204" rx="5" style={{ fill: "var(--screen)" }} />
          <circle cx="26" cy="27" r="4" style={{ fill: "var(--orange-t)" }} />
          <circle cx="40" cy="27" r="4" style={{ fill: "var(--yellow-t)" }} />
          <circle cx="54" cy="27" r="4" style={{ fill: "var(--teal-t)" }} />
          <text x="74" y="31.5" className="ill-code" style={{ fill: "var(--screen-text)", fontSize: 12 }}>
            team usage, by person
          </text>
          <line x1="24" x2="930" y1="62" y2="62" strokeWidth="1.5" strokeDasharray="7 6" style={{ stroke: "var(--orange-t)" }} opacity="0.85" />
          <line x1="24" x2="930" y1="186" y2="186" strokeWidth="1.5" style={{ stroke: "var(--screen-line)" }} />
          {BARS.map((group, g) => (
            <g key={g} transform={`translate(${34 + g * 64} 186)`}>
              {group.map((height, b) => (
                <rect
                  key={b}
                  className="grow"
                  x={b * 14}
                  y={-height}
                  width="10"
                  height={height}
                  rx="2"
                  style={css({
                    fill: `var(--${TOKEN_TONES[b]}-t)`,
                    "--i": g * 3 + b,
                  })}
                />
              ))}
              <circle cx="19" cy="14" r="5.5" style={{ fill: "var(--screen-line)" }} />
            </g>
          ))}
        </Face>
      </g>

      {/* Postgres and the bus that feeds it */}
      <g className="rise" style={css({ "--i": 2 })}>
        <Plate x={74} y={98} w={846} d={24} fill="var(--track)" />
        <Plate x={28} y={14} w={24} d={64} fill="var(--track)" />
        {[0, 1, 2, 3, 4].map((n) => (
          <Token
            key={n}
            x={868}
            y={110}
            tone={TOKEN_TONES[n % 3]}
            className="tok"
            style={css({ "--dx": `${bus.x}px`, "--dy": `${bus.y}px`, "--f": 0.12 + n * 0.19, "--dur": "11s", "--delay": `${-n * 2.2}s` })}
          />
        ))}
      </g>
      <g className="rise" style={css({ "--i": 3 })}>
        <ellipse cx={pt(46, 116)[0]} cy={pt(46, 116)[1]} rx="52" ry="26" style={{ fill: "var(--shadow)" }} filter="url(#tracker-soft)" />
        {[0, 1, 2].map((n) => (
          <Cyl key={n} x={40} y={110} z={n * 25} r={38} h={20} tone="blue" />
        ))}
      </g>

      {/* Lanes behind the gate */}
      <g className="rise" style={css({ "--i": 4 })}>
        {LANES.map((x, k) =>
          k === HELD ? null : (
            <g key={x}>
              <Plate x={x - 12} y={122} w={24} d={114} fill="var(--track)" />
              {[0, 1].map((n) => (
                <Token
                  key={n}
                  x={x}
                  y={230}
                  tone={TOKEN_TONES[(k + n) % 3]}
                  className="tok"
                  style={css({ "--dx": `${back.x}px`, "--dy": `${back.y}px`, "--f": 0.25 + n * 0.45, "--dur": "3.2s", "--delay": `${-(k * 0.7 + n * 1.6)}s` })}
                />
              ))}
            </g>
          )
        )}
      </g>

      {/* API gate */}
      <g className="rise" style={css({ "--i": 5 })}>
        {[-5, 145, 295, 445, 595, 745, 895].map((x) => (
          <Box key={x} x={x - 11} y={238} w={22} d={24} h={42} tone="blue" />
        ))}
        <Box x={-22} y={232} z={42} w={950} d={36} h={13} tone="ink" />
        <Face plane="left" at={[-22, 268, 55]}>
          {LANES.map((x, k) => (
            <circle key={x} cx={x + 22} cy="6.5" r="3.4" style={{ fill: k === HELD ? "var(--orange-t)" : "var(--teal-t)" }} />
          ))}
        </Face>
      </g>

      {/* Lanes in front of the gate */}
      <g className="rise" style={css({ "--i": 6 })}>
        {LANES.map((x, k) => (
          <g key={x}>
            <Plate x={x - 12} y={264} w={24} d={166} fill="var(--track)" />
            {k === HELD ? (
              <>
                <Box x={x - 44} y={284} z={0} w={6} d={6} h={22} tone="ink" />
                <Box x={x - 44} y={284} z={15} w={88} d={6} h={6} tone="orange" />
                {[0, 1, 2].map((n) => (
                  <Box key={n} x={x - 5} y={302 + n * 20} z={1} w={10} d={10} h={10} tone={TOKEN_TONES[n]} />
                ))}
              </>
            ) : (
              [0, 1, 2].map((n) => (
                <Token
                  key={n}
                  x={x}
                  y={422}
                  tone={TOKEN_TONES[(k + n) % 3]}
                  className="tok"
                  style={css({ "--dx": `${front.x}px`, "--dy": `${front.y}px`, "--f": 0.15 + n * 0.3, "--dur": "4.5s", "--delay": `${-(k * 0.55 + n * 1.5)}s` })}
                />
              ))
            )}
          </g>
        ))}
      </g>

      {LANES.map((x, i) => (
        <g key={x}>
          <Laptop x={x} i={i} />
          {i !== 2 && i !== 4 && <Transcripts x={x} i={i} />}
        </g>
      ))}

      {/* Annotations */}
      <g className="rise ill-notes" style={css({ "--i": 12 })} aria-hidden>
        <path className="ill-leader" d="M-296,378 L-296,348" />
        <path className="ill-leader" d="M-302,356 L-296,348 L-290,356" />
        <text y="402" textAnchor="middle" className="ill-label">
          <tspan x="-288">prompts and code</tspan>
          <tspan x="-288" dy="1.25em">stay on the machine</tspan>
        </text>

        <path className="ill-leader" d="M-262,132 L-222,166" />
        <text x="-268" y="128" textAnchor="end" className="ill-label">
          <tspan x="-268">only counts</tspan>
          <tspan x="-268" dy="1.25em">go up</tspan>
        </text>

        <text x={label(-22, 268, 55).x - 14} y={label(-22, 268, 55).y + 4} textAnchor="end" className="ill-label">
          <tspan x={label(-22, 268, 55).x - 14}>Go API checks</tspan>
          <tspan x={label(-22, 268, 55).x - 14} dy="1.25em">each device key</tspan>
        </text>

        <text x={label(40, 110, 76).x - 58} y={label(40, 110, 76).y - 8} textAnchor="end" className="ill-label">
          Postgres
        </text>
      </g>
    </svg>
  );
}
