import { useId, type CSSProperties, type ReactNode } from "react";
import { lookOfProject } from "@/lib/kit/looks";
import { Icon } from "../Icon";
import { Cover } from "./Cover";

/**
 * Project covers, ported from design/kb-wiki. Each is a schematic of what
 * the project does, drawn in its hue: a diagram, not data, so none shows a
 * number. A project without a drawing gets its glyph on a dotted field.
 *
 * Every colour is a CSS variable: fills use the classes c0–c3 (--k0…--k3),
 * strokes s0–s3, and `sh` is a sheet (--kit-sheet). Restyle a cover by
 * setting those variables on it or an ancestor; see KIT.md.
 *
 * To add one: write a component that returns the <svg> contents for a
 * 720×180 canvas using those classes, then register it in DRAWINGS.
 *
 * r10-motion: each drawing plays once (under a second) when its card is
 * hovered or focused, then rests exactly as drawn. The classes starting
 * `m-` mark the parts that move and `--i` orders them; the keyframes are in
 * kit-motion.css. Every animation ends on the resting drawing, so nothing
 * here changes what a still cover shows.
 */
type Drawing = (props: { uid: string }) => ReactNode;

/** Order in a staggered sequence. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

/** semantic-cache: one contiguous block of memory cells, scanned in order; the head is part-way through. */
const Cells: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-a`} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect className="c1" x="2" y="2" width="16" height="16" rx="3.5" />
      </pattern>
      <pattern id={`${uid}-b`} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect className="c2" x="2" y="2" width="16" height="16" rx="3.5" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-a)`} />
    <rect width="720" height="80" fill={`url(#${uid}-b)`} />
    <rect y="80" width="380" height="20" fill={`url(#${uid}-b)`} />
    {/* Motion only: six cells shown as not yet scanned, stepping right ahead of the head. Invisible at rest. */}
    <g className="m-unscan">
      <rect className="c0" x="260" y="80" width="120" height="20" />
      <rect x="260" y="80" width="120" height="20" fill={`url(#${uid}-a)`} />
    </g>
    <g className="m-head">
      <rect className="c3" x="382" y="82" width="16" height="16" rx="3.5" />
      <rect className="s3 m-ring" x="378.5" y="78.5" width="23" height="23" rx="6" strokeWidth="1.5" opacity=".45" />
    </g>
  </>
);

/** claude-tracker: transcripts → cctrack → API → Postgres → dashboard. */
const Pipeline: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-d`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle className="c1" cx="9" cy="9" r="1.6" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-d)`} />
    <path className="s2" d="M0 90h720" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
    <g transform="translate(360 90) scale(.82) translate(-373 -90)">
      <path className="s2" d="M214 90h34M304 90h34M394 90h34M484 90h34" strokeWidth="2" strokeLinecap="round" />
      {/* Motion only: one record travelling the line. Invisible at rest. */}
      <circle className="c3 m-packet" cx="0" cy="90" r="4" />
      <g transform="translate(160 62)">
        <g className="m-node" style={at(0)}>
          <rect className="sh" width="46" height="56" rx="7" />
          <rect className="s2" x=".75" y=".75" width="44.5" height="54.5" rx="6.5" strokeWidth="1.5" />
          <path className="s2" d="M10 16h26M10 26h18M10 36h24M10 46h12" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(252 66)">
        <g className="m-node" style={at(1)}>
          <rect className="c3" width="48" height="48" rx="12" />
          <path className="s0" d="m15 18 8 6-8 6M27 31h8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g transform="translate(342 66)">
        <g className="m-node" style={at(2)}>
          <rect className="sh" width="48" height="48" rx="24" />
          <circle className="s2" cx="24" cy="24" r="23.25" strokeWidth="1.5" />
          <path className="s3" d="M15 24h18M27 18l6 6-6 6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g transform="translate(434 64)">
        <g className="m-node" style={at(3)}>
          <path className="sh" d="M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43z" />
          <path
            className="s2"
            d="M2 9c0 4 9 7 21 7s21-3 21-7M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43zM2 26c0 4 9 7 21 7s21-3 21-7"
            strokeWidth="1.5"
          />
        </g>
      </g>
      <g transform="translate(522 62)">
        <g className="m-node" style={at(4)}>
          <rect className="sh" width="64" height="56" rx="8" />
          <rect className="s2" x=".75" y=".75" width="62.5" height="54.5" rx="7.5" strokeWidth="1.5" />
          <path className="s2" d="M1 13h62" strokeWidth="1.5" />
          <rect className="c2 m-bar" style={at(0)} x="11" y="34" width="7" height="13" rx="2" />
          <rect className="c3 m-bar" style={at(1)} x="23" y="24" width="7" height="23" rx="2" />
          <rect className="c2 m-bar" style={at(2)} x="35" y="30" width="7" height="17" rx="2" />
          <rect className="c2 m-bar" style={at(3)} x="47" y="21" width="7" height="26" rx="2" />
        </g>
      </g>
    </g>
  </>
);

/** BITS fest backend: an entry code on a field of the same modules. Schematic; it does not scan. */
const Entry: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-q`} width="70" height="70" patternUnits="userSpaceOnUse">
        <path
          className="c1"
          d="M0 0h10v10H0zM20 0h20v10H20zM50 10h10v10H50zM10 20h10v20H10zM30 20h10v10H30zM40 30h20v10H40zM0 50h10v10H0zM20 40h10v20H20zM40 50h10v10H40zM60 50h10v20H60zM30 60h10v10H30z"
        />
      </pattern>
      <pattern id={`${uid}-r`} width="110" height="50" patternUnits="userSpaceOnUse">
        <path
          className="c1"
          d="M10 10h10v10H10zM40 0h10v10H40zM70 20h20v10H70zM100 10h10v10h-10zM50 30h10v10H50zM0 40h10v10H0zM30 40h10v10H30zM90 40h10v10H90z"
        />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-q)`} />
    <rect width="720" height="180" fill={`url(#${uid}-r)`} />
    <g transform="translate(300 30)">
      <rect className="sh" x="-12" y="-12" width="144" height="144" rx="14" />
      <path className="c3" d="M0 0h40v40H0zM80 0h40v40H80zM0 80h40v40H0z" />
      <path className="sh" d="M10 10h20v20H10zM90 10h20v20H90zM10 90h20v20H10z" />
      <path className="c3 m-blink" d="M16 16h8v8h-8zM96 16h8v8h-8zM16 96h8v8h-8z" />
      <path
        className="c2"
        d="M50 0h10v10H50zM60 10h10v20H60zM50 30h10v10H50zM0 50h20v10H0zM30 50h10v10H30zM50 50h20v10H50zM80 50h10v10H80zM100 50h20v10h-20zM60 60h10v20H60zM90 70h10v10H90zM50 80h10v10H50zM70 90h20v10H70zM110 80h10v20h-10zM50 100h10v20H50zM80 110h20v10H80zM100 100h10v10h-10zM20 60h10v10H20zM110 60h10v10h-10z"
      />
      {/* Motion only: the reader's line passing over the code. Invisible at rest. */}
      <rect className="c3 m-beam" x="-6" y="-1" width="132" height="3" rx="1.5" />
    </g>
  </>
);

/** University admin systems: hostel wings on a plan, their rooms filling up to capacity. */
const ROOMS: number[][] = [
  [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
  [2, 2, 2, 2, 2, 2, 2, 3, 1, 1, 1, 1],
  [2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1],
];

/** Where each filled room comes in the fill order, counted across the wings. */
const ROOM_ORDER = (() => {
  let n = 0;
  return ROOMS.map((wing) => wing.map((room) => (room >= 2 ? n++ : -1)));
})();

const Wings: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-g`} width="24" height="24" patternUnits="userSpaceOnUse">
        <path className="s1" d="M24 .5H.5V24" strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-g)`} />
    <path className="s2" d="M279 93h24M417 93h24" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />
    {ROOMS.map((wing, w) => (
      <g key={w} transform={`translate(${165 + w * 138} 48)`}>
        <rect className="sh" width="114" height="90" rx="9" />
        <rect className="s2" x=".75" y=".75" width="112.5" height="88.5" rx="8.25" strokeWidth="1.5" />
        {wing.map((room, r) => (
          <rect
            key={r}
            className={room >= 2 ? `c${room} m-seq` : `c${room}`}
            style={room >= 2 ? at(ROOM_ORDER[w][r]) : undefined}
            x={12 + (r % 4) * 24}
            y={12 + Math.floor(r / 4) * 24}
            width="18"
            height="18"
            rx="4"
          />
        ))}
      </g>
    ))}
  </>
);

/** Agent harness: an ordered list of plugins with one changed, the loop that runs them, and the gate with its noise band. */
const Loop: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-d`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle className="c1" cx="9" cy="9" r="1.6" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-d)`} />
    <path className="s2" d="M0 96h720" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
    <path className="s2" d="M290 96h26M404 96h26" strokeWidth="2" strokeLinecap="round" />
    <g transform="translate(160 46)">
      <rect className="sh" width="126" height="100" rx="10" />
      <rect className="s2" x=".75" y=".75" width="124.5" height="98.5" rx="9.25" strokeWidth="1.5" />
      <rect className="c2" x="14" y="12" width="98" height="10" rx="5" />
      <rect className="c2" x="14" y="28.5" width="78" height="10" rx="5" />
      <rect className="c3 m-blink" x="14" y="45" width="98" height="10" rx="5" />
      <rect className="c2" x="14" y="61.5" width="64" height="10" rx="5" />
      <rect className="c2" x="14" y="78" width="88" height="10" rx="5" />
    </g>
    <g transform="translate(360 96)">
      <circle className="sh" r="38" />
      <circle className="s2" r="37.25" strokeWidth="1.5" />
      <g className="m-spin">
        <path
          className="s3"
          d="M19.3 -9A21.3 21.3 0 0 0 -18.4 -10.6M-19.3 9A21.3 21.3 0 0 0 18.4 10.6"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          className="s3"
          d="M20.8 -20.5v11.8H9M-20.8 20.5V8.7H-9"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
    <g transform="translate(434 46)">
      <rect className="sh" width="126" height="100" rx="10" />
      <rect className="s2" x=".75" y=".75" width="124.5" height="98.5" rx="9.25" strokeWidth="1.5" />
      <rect className="c1" x="1.5" y="44" width="123" height="28" />
      <path className="s2" d="M14 58h98" strokeWidth="1.5" strokeDasharray="3 5" strokeLinecap="round" />
      <path className="s2" d="M30 62V52M63 55v10" strokeWidth="1.5" strokeLinecap="round" />
      <path className="s3 m-seq" style={at(33)} d="M96 60V24" strokeWidth="1.5" strokeLinecap="round" />
      <circle className="c2" cx="30" cy="62" r="4.5" />
      <circle className="c2" cx="30" cy="52" r="4.5" />
      <circle className="c2" cx="63" cy="55" r="4.5" />
      <circle className="c2" cx="63" cy="65" r="4.5" />
      <circle className="c2" cx="96" cy="60" r="4.5" />
      <circle className="c3 m-win" cx="96" cy="24" r="5.5" />
    </g>
  </>
);

/** Hushnote: system audio as a waveform, turning into speaker-labelled transcript lines. */
const WAVE = Array.from({ length: 72 }, (_, i) =>
  Math.round(8 + 54 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 1))),
);
const LINES: { who: 2 | 3; a: number; b: number }[] = [
  { who: 3, a: 132, b: 84 },
  { who: 2, a: 104, b: 0 },
  { who: 3, a: 148, b: 56 },
];

const Wave: Drawing = () => (
  <>
    {WAVE.map((h, i) => (
      <rect
        key={i}
        className={i < 33 ? "c2 m-seq" : "c1"}
        style={i < 33 ? at(i * 0.7) : undefined}
        x={i * 10 + 3}
        y={96 - h / 2}
        width="4"
        height={h}
        rx="2"
      />
    ))}
    <path className="s3" d="M335 40v112" strokeWidth="2" strokeLinecap="round" />
    <g transform="translate(352 46)">
      <rect className="sh" width="218" height="100" rx="10" />
      <rect className="s2" x=".75" y=".75" width="216.5" height="98.5" rx="9.25" strokeWidth="1.5" />
      {LINES.map((l, i) => (
        <g key={i} transform={`translate(16 ${16 + i * 29})`} className="m-seq" style={at(22 + i * 7)}>
          <circle className={`c${l.who}`} cx="6" cy="6" r="6" />
          <rect className="c2" x="22" y="-1" width={l.a} height="6" rx="3" />
          {l.b > 0 && <rect className="c1" x="22" y="10" width={l.b} height="6" rx="3" />}
        </g>
      ))}
    </g>
  </>
);

/** DealProof: a claim ledger, each row a claim with its status mark. */
const Ledger: Drawing = ({ uid }) => (
  <>
    <defs>
      <pattern id={`${uid}-l`} width="720" height="18" patternUnits="userSpaceOnUse">
        <path className="s1" d="M0 17.5h720" strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="720" height="180" fill={`url(#${uid}-l)`} />
    <path className="s1" d="M96.5 0v180M623.5 0v180" strokeWidth="1" />
    <g transform="translate(206 46)">
      <rect className="sh" width="308" height="100" rx="10" />
      <rect className="s2" x=".75" y=".75" width="306.5" height="98.5" rx="9.25" strokeWidth="1.5" />
      <path className="s1" d="M1.5 25h305M1.5 50h305M1.5 75h305" strokeWidth="1.5" />
      <path className="s1" d="M258.5 1.5v97" strokeWidth="1.5" />
      {/* Each row: the claim, then its mark. supported, contradicted, cannot verify, not checked */}
      <g className="m-seq" style={at(0)}>
        <rect className="c2" x="16" y="9" width="150" height="7" rx="3.5" />
        <rect className="c1" x="176" y="9" width="56" height="7" rx="3.5" />
      </g>
      <g className="m-seq" style={at(5)}>
        <circle className="c3" cx="283" cy="12.5" r="8" />
        <path className="s0" d="m279.2 12.7 2.7 2.7 4.7-5.4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="m-seq" style={at(10)}>
        <rect className="c2" x="16" y="34" width="118" height="7" rx="3.5" />
        <rect className="c1" x="144" y="34" width="72" height="7" rx="3.5" />
      </g>
      <g className="m-seq" style={at(15)}>
        <circle className="s3" cx="283" cy="37.5" r="7.25" strokeWidth="1.5" />
        <path className="s3" d="m280 34.5 6 6M286 34.5l-6 6" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="m-seq" style={at(20)}>
        <rect className="c2" x="16" y="59" width="172" height="7" rx="3.5" />
      </g>
      <g className="m-seq" style={at(25)}>
        <circle className="s2" cx="283" cy="62.5" r="7.25" strokeWidth="1.5" />
        <path className="s3" d="M279.5 62.5h7" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="m-seq" style={at(30)}>
        <rect className="c2" x="16" y="84" width="96" height="7" rx="3.5" />
        <rect className="c1" x="122" y="84" width="64" height="7" rx="3.5" />
      </g>
      <circle className="s2 m-seq" style={at(35)} cx="283" cy="87.5" r="7.25" strokeWidth="1.5" strokeDasharray="3 3.5" />
    </g>
  </>
);

/** Openlane: listings in lanes, and a filter that only the eligible ones pass. */
const LISTED: [number, number][] = [
  [150, 0], [204, 0], [276, 0],
  [176, 1], [244, 1],
  [150, 2], [212, 2], [270, 2],
  [186, 3], [258, 3],
];
const PASSED: [number, number][] = [
  [408, 0],
  [462, 2], [528, 2],
  [420, 3],
];

const Lanes: Drawing = () => (
  <>
    <path className="s1" d="M0 30h720M0 60h720M0 90h720M0 120h720M0 150h720" strokeWidth="2" strokeDasharray="14 10" />
    {LISTED.map(([x, lane]) => (
      <rect key={`${x}-${lane}`} className="c2" x={x} y={37 + lane * 30} width="40" height="16" rx="5" />
    ))}
    <rect className="sh" x="340" y="22" width="16" height="136" rx="8" />
    <rect className="s2" x="340.75" y="22.75" width="14.5" height="134.5" rx="7.25" strokeWidth="1.5" />
    <path className="s2" d="M348 34v112" strokeWidth="1.5" strokeDasharray="1 6" strokeLinecap="round" />
    <path className="s2" d="M364 45h36M364 105h90M364 135h48" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" />
    {PASSED.map(([x, lane], i) => (
      <rect
        key={`${x}-${lane}`}
        className="c3 m-pass"
        style={at(i)}
        x={x}
        y={37 + lane * 30}
        width="40"
        height="16"
        rx="5"
      />
    ))}
  </>
);

const DRAWINGS: Record<string, Drawing> = {
  "claude-tracker": Pipeline,
  "semantic-cache": Cells,
  "bits-fest-backend": Entry,
  "university-admin-systems": Wings,
  "agent-harness": Loop,
  hushnote: Wave,
  dealproof: Ledger,
  openlane: Lanes,
};

/** What each drawing shows, for a page cover's label and caption. */
export const coverCaption: Record<string, string> = {
  "claude-tracker": "Transcripts, the cctrack CLI, the API, Postgres and the dashboard, in order",
  "semantic-cache": "One contiguous block of memory cells, scanned in order",
  "bits-fest-backend": "A QR entry code, drawn as a schematic",
  "university-admin-systems": "Hostel wings, their rooms filling up to capacity",
  "agent-harness": "Ordered plugins, the loop that runs them, and the noise gate",
  hushnote: "A waveform becoming a speaker-labelled transcript",
  dealproof: "A claim ledger, each claim with its status mark",
  openlane: "Listings in lanes, and the filter only eligible ones pass",
};

/**
 * A project's cover band. Decorative by default (inside a card the name
 * says what it is); pass `label` to make it a figure, or `label` = true to
 * use its caption.
 */
export function ProjectCover({
  slug,
  label,
  note,
  play,
  className,
}: {
  slug: string;
  label?: string | true;
  note?: ReactNode;
  /** For a cover outside a card: play the drawing on "hover", or once on "load". See Cover. */
  play?: "hover" | "load";
  className?: string;
}) {
  const uid = `kcv${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { hue, icon } = lookOfProject(slug);
  const Drawing = DRAWINGS[slug];
  return (
    <Cover hue={hue} label={label === true ? coverCaption[slug] : label} note={note} play={play} className={className}>
      <svg className="kit-cv" viewBox="0 0 720 180" preserveAspectRatio="xMidYMid slice" focusable="false">
        <rect className="c0" width="720" height="180" />
        {Drawing ? (
          <Drawing uid={uid} />
        ) : (
          <>
            <defs>
              <pattern id={`${uid}-f`} width="18" height="18" patternUnits="userSpaceOnUse">
                <circle className="c1" cx="9" cy="9" r="1.6" />
              </pattern>
            </defs>
            <rect width="720" height="180" fill={`url(#${uid}-f)`} />
          </>
        )}
      </svg>
      {!Drawing && (
        <span className="kit-cv-glyph">
          <Icon name={icon} size={30} />
        </span>
      )}
    </Cover>
  );
}

/** Slugs that have a drawing of their own. */
export const DRAWN_PROJECTS = Object.keys(DRAWINGS);
