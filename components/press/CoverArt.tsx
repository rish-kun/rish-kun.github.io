import type { CSSProperties, ReactNode } from "react";
import { type Book, EDITIONS, editionRange, fmt } from "@/lib/books";
import { rng, hash, r2 } from "@/lib/rand";

/* ------------------------------------------------------------------ */
/* Generated cover art. Every drawing is in millimetres (the book's     */
/* trim size), seeded from the slug, and derived from what the project  */
/* actually does.                                                       */
/* ------------------------------------------------------------------ */

function Svg({ b, children }: { b: Book; children: ReactNode }) {
  return (
    <svg
      className="cv-art"
      viewBox={`0 0 ${b.trim.w} ${b.trim.h}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** I. Redacted transcript: every prompt blacked out, one line of counts escapes. */
function ArtTracker({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const rows: ReactNode[] = [];
  const top = 80;
  const step = 4.3;
  const countsRow = 17;
  for (let i = 0; i < 24; i++) {
    const y = top + i * step;
    if (i === countsRow) {
      rows.push(
        <g key={i}>
          <text x="11" y={y + 2.1} fontFamily="var(--f-mono)" fontSize="2.55" fill={p.ink} letterSpacing=".05">
            tokens · model · speed · session
          </text>
          <line x1="66" y1={y + 1.2} x2={b.trim.w} y2={y + 1.2} stroke={p.ink} strokeWidth=".32" />
          <path d={`M${b.trim.w - 5} ${y - 0.2} l1.6 1.4 l-1.6 1.4`} fill="none" stroke={p.ink} strokeWidth=".32" />
        </g>,
      );
      continue;
    }
    if (r() < 0.12 && i !== countsRow - 1 && i !== countsRow + 1) continue; // paragraph break
    let x = 11 + (r() < 0.18 ? 6 : 0);
    const end = 125 - (r() < 0.3 ? r() * 40 : r() * 6);
    while (x < end - 4) {
      const w = Math.min(end - x, 5 + r() * 26);
      rows.push(<rect key={`${i}-${x}`} x={r2(x)} y={r2(y)} width={r2(w)} height="2.5" rx=".35" fill={p.deep} />);
      x += w + 1.8;
    }
  }
  return (
    <Svg b={b}>
      <rect x="11" y={top - 7} width="20" height=".3" fill={p.ink} opacity=".5" />
      {rows}
    </Svg>
  );
}

/** II. The flat scan: 768-d embeddings as tick rows; the nearest neighbour is foil. */
function ArtCache({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const rows = 34;
  const cols = 50;
  const hit = 22;
  const paths: ReactNode[] = [];
  for (let i = 0; i < rows; i++) {
    const y = 112 + i * 2.15;
    let d = "";
    for (let j = 0; j < cols; j++) {
      const v = Math.abs(Math.sin(j * 0.37 + i * 1.7) * 0.6 + (r() - 0.5) * 1.1);
      const h = 0.25 + v * 1.55;
      d += `M${r2(10.5 + j * 2.15)} ${r2(y)}v-${r2(h)}`;
    }
    paths.push(
      <path
        key={i}
        d={d}
        stroke={i === hit ? p.foil : p.deep}
        strokeWidth={i === hit ? 0.62 : 0.5}
        fill="none"
        opacity={i === hit ? 1 : 0.95}
      />,
    );
  }
  const yh = 112 + hit * 2.15;
  return (
    <Svg b={b}>
      {paths}
      <path d={`M4 ${yh - 0.9}h3.5`} stroke={p.foil} strokeWidth=".5" />
      <text x={b.trim.w - 10.5} y={yh - 3.1} textAnchor="end" fontFamily="var(--f-bodoni)" fontStyle="italic" fontSize="2.6" fill={p.foil}>
        0.94
      </text>
    </Svg>
  );
}

/** III. A TOTP entry pass: 25 × 25 modules, finder squares and all. */
function ArtFest({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const n = 25;
  const m = 3.7;
  const ox = (b.trim.w - n * m) / 2;
  const oy = 118;
  const cells: ReactNode[] = [];
  const finder = (cx: number, cy: number) =>
    (x: number, y: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
  const fs = [finder(0, 0), finder(n - 7, 0), finder(0, n - 7)];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (fs.some((f) => f(x, y)) || (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)) continue;
      const v = r();
      if (v < 0.47) {
        cells.push(
          <rect key={`${x}-${y}`} x={r2(ox + x * m)} y={r2(oy + y * m)} width={m - 0.35} height={m - 0.35} fill={v < 0.035 ? p.foil : p.ink} />,
        );
      }
    }
  }
  const Finder = ({ x, y }: { x: number; y: number }) => (
    <g>
      <rect x={ox + x * m + 0.7} y={oy + y * m + 0.7} width={7 * m - 1.75} height={7 * m - 1.75} fill="none" stroke={p.ink} strokeWidth={m * 0.95} />
      <rect x={ox + (x + 2) * m} y={oy + (y + 2) * m} width={3 * m - 0.35} height={3 * m - 0.35} fill={p.foil} />
    </g>
  );
  return (
    <Svg b={b}>
      <Finder x={0} y={0} />
      <Finder x={n - 7} y={0} />
      <Finder x={0} y={n - 7} />
      {cells}
    </Svg>
  );
}

/** IV. A site plan: five wings of rooms, nearly full, a few held for preferences. */
function ArtBeds({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const cells: ReactNode[] = [];
  const wings = 5;
  const rows = 17;
  const cw = 3.5;
  const ch = 3.2;
  const top = 116;
  for (let w = 0; w < wings; w++) {
    const x0 = 15 + w * 23.5;
    cells.push(
      <rect key={`w${w}`} x={x0 - 1.4} y={top - 1.4} width={cw * 2 + 2.6 + 2.8} height={rows * (ch + 0.7) + 2.1} fill="none" stroke={p.ink} strokeWidth=".28" />,
    );
    cells.push(
      <text key={`l${w}`} x={x0 + 5.4} y={top - 3.6} textAnchor="middle" fontFamily="var(--f-cormorant)" fontStyle="italic" fontSize="3.1" fill={p.ink}>
        {"ABCDE"[w]}
      </text>,
    );
    for (let c = 0; c < 2; c++) {
      for (let i = 0; i < rows; i++) {
        const x = x0 + c * (cw + 2.6);
        const y = top + i * (ch + 0.7);
        const v = r();
        const filled = v < 0.88;
        const held = v < 0.05;
        cells.push(
          <rect
            key={`${w}-${c}-${i}`}
            x={r2(x)}
            y={r2(y)}
            width={cw}
            height={ch}
            fill={held ? p.foil : filled ? p.ink : "none"}
            stroke={filled ? "none" : p.ink}
            strokeWidth=".22"
          />,
        );
      }
    }
  }
  return <Svg b={b}>{cells}</Svg>;
}

/** V. Kernel, plugin ring, and the gate. One plugin is the proposed change. */
function ArtHarness({ b }: { b: Book }) {
  const p = b.palette;
  const cx = b.trim.w / 2;
  const cy = 140;
  const arcs: ReactNode[] = [];
  const n = 11;
  const R = 22;
  const gap = 4;
  for (let i = 0; i < n; i++) {
    const a0 = ((i * 360) / n + gap / 2 - 90) * (Math.PI / 180);
    const a1 = (((i + 1) * 360) / n - gap / 2 - 90) * (Math.PI / 180);
    const d = `M${r2(cx + R * Math.cos(a0))} ${r2(cy + R * Math.sin(a0))} A${R} ${R} 0 0 1 ${r2(cx + R * Math.cos(a1))} ${r2(cy + R * Math.sin(a1))}`;
    arcs.push(
      <path key={i} d={d} stroke={i === 3 ? p.foil : p.ink} strokeWidth="6.5" fill="none" opacity={i === 3 ? 1 : i % 2 ? 0.55 : 0.82} />,
    );
  }
  const ticks: ReactNode[] = [];
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 - 90) * (Math.PI / 180);
    const r1 = 46;
    const r0 = i % 6 === 0 ? 43.5 : 44.8;
    ticks.push(
      <line key={i} x1={r2(cx + r0 * Math.cos(a))} y1={r2(cy + r0 * Math.sin(a))} x2={r2(cx + r1 * Math.cos(a))} y2={r2(cy + r1 * Math.sin(a))} stroke={p.ink} strokeWidth=".25" opacity=".45" />,
    );
  }
  return (
    <Svg b={b}>
      {ticks}
      <circle cx={cx} cy={cy} r="35" fill="none" stroke={p.foil} strokeWidth=".4" strokeDasharray="1.2 1.6" />
      {arcs}
      <circle cx={cx} cy={cy} r="9.5" fill={p.ink} />
    </Svg>
  );
}

/** VI. A recording; two cited spans are bracketed in the second colour. */
function ArtHush({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const n = 70;
  const cy = 138;
  const bars: ReactNode[] = [];
  const cited = (i: number) => (i >= 14 && i <= 24) || (i >= 44 && i <= 51);
  for (let i = 0; i < n; i++) {
    const env = Math.max(0.15, Math.sin(i * 0.19) ** 2 * 0.8 + Math.sin(i * 0.051 + 1) * 0.35);
    const h = 1 + env * (5 + r() * 15);
    const x = 11 + i * 1.44;
    bars.push(
      <rect key={i} x={r2(x)} y={r2(cy - h / 2)} width=".78" height={r2(h)} rx=".39" fill={cited(i) ? p.foil : p.ink} opacity={cited(i) ? 1 : 0.42} />,
    );
  }
  const Bracket = ({ a, z, n: k }: { a: number; z: number; n: string }) => {
    const x0 = 11 + a * 1.44 - 1.2;
    const x1 = 11 + z * 1.44 + 2;
    return (
      <g stroke={p.foil} strokeWidth=".3" fill="none">
        <path d={`M${x0 + 1.2} ${cy - 17}h-1.2v34h1.2`} />
        <path d={`M${x1 - 1.2} ${cy - 17}h1.2v34h-1.2`} />
        <text x={x1 + 1} y={cy - 16} fontFamily="var(--f-serif)" fontSize="3" fill={p.foil} stroke="none">
          {k}
        </text>
      </g>
    );
  };
  return (
    <Svg b={b}>
      <line x1="8" x2={b.trim.w - 8} y1={cy} y2={cy} stroke={p.ink} strokeWidth=".15" opacity=".5" />
      {bars}
      <Bracket a={14} z={24} n="1" />
      <Bracket a={44} z={51} n="2" />
    </Svg>
  );
}

/** VII. A claim ledger: every row ends in one of four verdicts. */
function ArtLedger({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const top = 116;
  const step = 6.4;
  const rows: ReactNode[] = [];
  const verdicts = [0, 0, 1, 0, 2, 0, 3, 0, 0, 2, 0, 1, 0];
  verdicts.forEach((v, i) => {
    const y = top + i * step;
    const w1 = 30 + r() * 52;
    const gx = b.trim.w - 16;
    rows.push(
      <g key={i}>
        <line x1="12" x2={b.trim.w - 10} y1={y + 2.6} y2={y + 2.6} stroke={p.foil} strokeWidth=".14" opacity=".35" />
        <rect x="27" y={y - 0.9} width={r2(w1)} height="1.5" fill={p.foil} opacity=".2" />
        {r() < 0.55 && <rect x={r2(27 + w1 + 2)} y={y - 0.9} width={r2(6 + r() * 14)} height="1.5" fill={p.foil} opacity=".2" />}
        <text x="15.5" y={y + 0.5} fontFamily="var(--f-caslon)" fontSize="2.6" fill={p.ink} opacity=".75">
          {String(i + 1).padStart(2, "0")}
        </text>
        {v === 0 && <circle cx={gx} cy={y - 0.2} r="1.35" fill={p.ink} />}
        {v === 1 && <path d={`M${gx - 1.2} ${y - 1.4}l2.4 2.4m0 -2.4l-2.4 2.4`} stroke={p.foil} strokeWidth=".45" />}
        {v === 2 && (
          <g>
            <circle cx={gx} cy={y - 0.2} r="1.25" fill="none" stroke={p.ink} strokeWidth=".35" />
            <path d={`M${gx} ${y - 1.45}a1.25 1.25 0 0 1 0 2.5z`} fill={p.ink} />
          </g>
        )}
        {v === 3 && <circle cx={gx} cy={y - 0.2} r="1.25" fill="none" stroke={p.ink} strokeWidth=".35" strokeDasharray=".6 .5" />}
      </g>,
    );
  });
  return (
    <Svg b={b}>
      <line x1="24" x2="24" y1={top - 8} y2={top + verdicts.length * step - 2} stroke={p.ink} strokeWidth=".35" />
      <line x1="12" x2={b.trim.w - 10} y1={top - 5} y2={top - 5} stroke={p.ink} strokeWidth=".35" />
      {rows}
    </Svg>
  );
}

/** VIII. Lanes: most listings stop where eligibility fails; three run to the edge. */
function ArtLanes({ b }: { b: Book }) {
  const r = rng(hash(b.slug));
  const p = b.palette;
  const lines: ReactNode[] = [];
  const n = 30;
  const angle = (-58 * Math.PI) / 180;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const open = new Set([7, 16, 23]);
  for (let i = 0; i < n; i++) {
    const x0 = -60 + i * 6.2;
    const y0 = b.trim.h + 2;
    const full = 180;
    const len = open.has(i) ? full : 18 + r() * 70;
    const x1 = x0 - dx * -len;
    const y1 = y0 + dy * len;
    const isOpen = open.has(i);
    lines.push(
      <g key={i}>
        <line x1={r2(x0)} y1={r2(y0)} x2={r2(x1)} y2={r2(y1)} stroke={isOpen ? p.foil : p.ink} strokeWidth={isOpen ? 1.1 : 0.32} opacity={isOpen ? 1 : 0.55} />
        {!isOpen && <circle cx={r2(x1)} cy={r2(y1)} r=".75" fill={p.ink} opacity=".7" />}
      </g>,
    );
  }
  return (
    <Svg b={b}>
      <defs>
        <clipPath id="lanes-clip">
          <rect x="0" y="92" width={b.trim.w} height={b.trim.h - 92} />
        </clipPath>
      </defs>
      <g clipPath="url(#lanes-clip)">{lines}</g>
    </Svg>
  );
}

const ART: Record<string, (p: { b: Book }) => ReactNode> = {
  "claude-tracker": ArtTracker,
  "semantic-cache": ArtCache,
  "fest-backend": ArtFest,
  "five-thousand-beds": ArtBeds,
  harness: ArtHarness,
  hushnote: ArtHush,
  dealproof: ArtLedger,
  openlane: ArtLanes,
};

/* ------------------------------------------------------------------ */
/* Cover typography. Sizes are in cqw of the cover, so every cover      */
/* scales as one piece at any size.                                     */
/* ------------------------------------------------------------------ */

function CoverType({ b }: { b: Book }) {
  const e = EDITIONS[b.slug];
  switch (b.slug) {
    case "claude-tracker":
      return (
        <>
          <div className="cv-row cv-top" style={{ fontFamily: "var(--f-sans)" }}>
            <span>Vol. I</span>
            <span>press.rishit</span>
          </div>
          <h3 className="cv-title" style={{ top: "15cqw", fontFamily: "var(--f-mono)", fontWeight: 500, fontSize: "9.6cqw", letterSpacing: "-.02em" }}>
            claude-tracker
          </h3>
          <p className="cv-sub" style={{ top: "29cqw", fontFamily: "var(--f-sans)", fontSize: "4.4cqw", maxWidth: "66cqw", lineHeight: 1.22 }}>
            Counting a team&rsquo;s tokens without reading a word
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-sans)" }}>
            <span>Rishit Verma</span>
            <span style={{ fontFamily: "var(--f-mono)" }}>{fmt(e.commits)} commits</span>
          </div>
        </>
      );
    case "semantic-cache":
      return (
        <>
          <h3 className="cv-title foil" style={{ top: "9cqw", fontFamily: "var(--f-bodoni)", fontStyle: "italic", fontWeight: 400, fontSize: "19cqw", lineHeight: 0.92, letterSpacing: "-.025em" }}>
            semantic
            <br />
            cache
          </h3>
          <p className="cv-sub" style={{ top: "52cqw", fontFamily: "var(--f-bodoni)", fontSize: "4.3cqw", maxWidth: "62cqw", lineHeight: 1.25 }}>
            A hundred thousand vectors in eleven milliseconds
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-bodoni)", fontSize: "3.6cqw", letterSpacing: ".06em" }}>
            <span>RISHIT VERMA</span>
            <span style={{ fontStyle: "italic", letterSpacing: 0 }}>II</span>
          </div>
        </>
      );
    case "fest-backend":
      return (
        <>
          <h3 className="cv-title" style={{ top: "7cqw", fontFamily: "var(--f-shoulders)", fontWeight: 800, fontSize: "21cqw", lineHeight: 0.84, textTransform: "uppercase", letterSpacing: "-.005em" }}>
            The Fest
            <br />
            Backend
          </h3>
          <p className="cv-sub" style={{ top: "47cqw", fontFamily: "var(--f-shoulders)", fontWeight: 600, fontSize: "4.6cqw", textTransform: "uppercase", letterSpacing: ".06em" }}>
            Oasis &amp; Apogee · BITS Pilani
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-shoulders)", fontWeight: 600, fontSize: "4.2cqw", textTransform: "uppercase", letterSpacing: ".06em" }}>
            <span>₹2 Cr+</span>
            <span>6,000+</span>
            <span>Rishit Verma</span>
          </div>
        </>
      );
    case "five-thousand-beds":
      return (
        <>
          <div className="cv-row cv-top" style={{ fontFamily: "var(--f-cormorant)", fontStyle: "italic", fontSize: "4cqw" }}>
            <span>Volume the fourth</span>
          </div>
          <h3 className="cv-title" style={{ top: "15cqw", fontFamily: "var(--f-cormorant)", fontWeight: 500, fontSize: "14.5cqw", lineHeight: 0.95, letterSpacing: "-.01em" }}>
            Five Thousand <em className="foil" style={{ fontStyle: "italic" }}>Beds</em>
          </h3>
          <p className="cv-sub" style={{ top: "50cqw", fontFamily: "var(--f-cormorant)", fontStyle: "italic", fontSize: "5cqw", maxWidth: "70cqw", lineHeight: 1.15 }}>
            Hostel allocation as a knapsack, and other campus systems
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-cormorant)", fontSize: "4.2cqw", letterSpacing: ".08em" }}>
            <span>RISHIT VERMA</span>
          </div>
        </>
      );
    case "harness":
      return (
        <>
          <h3 className="cv-title" style={{ top: "10cqw", fontFamily: "var(--f-unbounded)", fontWeight: 500, fontSize: "9cqw", lineHeight: 1.05, textTransform: "uppercase", letterSpacing: ".01em" }}>
            The
            <br />
            Harness
          </h3>
          <p className="cv-sub" style={{ top: "34cqw", fontFamily: "var(--f-unbounded)", fontWeight: 300, fontSize: "3.5cqw", maxWidth: "60cqw", lineHeight: 1.4 }}>
            An agent that changes itself only when the evals agree
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-unbounded)", fontWeight: 300, fontSize: "2.9cqw", letterSpacing: ".04em" }}>
            <span>RISHIT VERMA</span>
            <span>V</span>
          </div>
        </>
      );
    case "hushnote":
      return (
        <>
          <h3 className="cv-title foil" style={{ top: "11cqw", fontFamily: "var(--f-serif)", fontStyle: "italic", fontWeight: 400, fontSize: "19cqw", letterSpacing: "-.03em", fontVariationSettings: '"opsz" 72' }}>
            hushnote
          </h3>
          <p className="cv-sub" style={{ top: "37cqw", fontFamily: "var(--f-serif)", fontSize: "5cqw", maxWidth: "64cqw", lineHeight: 1.2 }}>
            A meeting notebook that has to cite its sources
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-serif)", fontStyle: "italic", fontSize: "4.4cqw" }}>
            <span>Rishit Verma</span>
            <span>vi</span>
          </div>
        </>
      );
    case "dealproof":
      return (
        <>
          <h3 className="cv-title" style={{ top: "12cqw", fontFamily: "var(--f-caslon)", fontWeight: 400, fontSize: "16cqw", letterSpacing: "-.015em" }}>
            DealProof
          </h3>
          <p className="cv-sub" style={{ top: "35cqw", fontFamily: "var(--f-serif)", fontStyle: "italic", fontSize: "4.8cqw", maxWidth: "66cqw", lineHeight: 1.22, color: "var(--cv-foil)" }}>
            Every claim gets a source, or an honest verdict
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-caslon)", fontSize: "4cqw", letterSpacing: ".1em" }}>
            <span>RISHIT VERMA</span>
            <span>VII</span>
          </div>
        </>
      );
    case "openlane":
      return (
        <>
          <h3 className="cv-title" style={{ top: "11cqw", fontFamily: "var(--f-syne)", fontWeight: 700, fontSize: "14cqw", letterSpacing: "-.03em" }}>
            Openlane
          </h3>
          <p className="cv-sub" style={{ top: "30cqw", fontFamily: "var(--f-syne)", fontWeight: 500, fontSize: "4.3cqw", maxWidth: "62cqw", lineHeight: 1.2 }}>
            Five hundred and seventy-nine commits in October
          </p>
          <div className="cv-row cv-bottom" style={{ fontFamily: "var(--f-syne)", fontWeight: 600, fontSize: "3.6cqw" }}>
            <span>Rishit Verma</span>
            <span>Private edition</span>
          </div>
        </>
      );
  }
  return null;
}

export function coverVars(b: Book): CSSProperties {
  return {
    ["--cv" as string]: b.palette.cover,
    ["--cv-ink" as string]: b.palette.ink,
    ["--cv-foil" as string]: b.palette.foil,
    ["--cv-deep" as string]: b.palette.deep,
    ["--cv-end" as string]: b.palette.end,
    ["--tone" as string]: b.palette.tone,
    ["--face" as string]: b.face,
  };
}

export function CoverFront({ b }: { b: Book }) {
  const Art = ART[b.slug];
  return (
    <div className="cv" data-slug={b.slug}>
      <Art b={b} />
      <CoverType b={b} />
      <span className="cv-hinge" aria-hidden="true" />
    </div>
  );
}

/** Average advance per character (em) for each spine face, used to fit titles. */
const SPINE_FW: Record<string, number> = {
  "claude-tracker": 0.6,
  "semantic-cache": 0.42,
  "fest-backend": 0.44,
  "five-thousand-beds": 0.44,
  harness: 0.78,
  hushnote: 0.42,
  dealproof: 0.5,
  openlane: 0.66,
};

/** Spine: volume numeral at the head, title down the spine, press mark at the tail. */
export function SpineFace({ b }: { b: Book }) {
  const caps = ["fest-backend", "harness"].includes(b.slug);
  return (
    <div className="sp" data-slug={b.slug}>
      <span className="sp-vol">{b.roman}</span>
      <span
        className={`sp-title${b.slug === "semantic-cache" || b.slug === "hushnote" ? " foil" : ""}`}
        style={{
          ["--chars" as string]: b.title.length,
          ["--fw" as string]: SPINE_FW[b.slug] ?? 0.5,
          fontFamily: b.face,
          textTransform: caps ? "uppercase" : undefined,
          fontStyle: b.slug === "semantic-cache" || b.slug === "hushnote" ? "italic" : undefined,
          fontWeight: b.slug === "fest-backend" ? 800 : b.slug === "openlane" ? 700 : b.slug === "claude-tracker" ? 500 : 400,
        }}
      >
        {b.title}
      </span>
      <span className="sp-foot">
        <span className="sp-author">Verma</span>
        <span className="sp-mark">r.</span>
      </span>
    </div>
  );
}

/** First recto under the cover: the half-title page. */
export function TitlePage({ b }: { b: Book }) {
  const e = EDITIONS[b.slug];
  return (
    <div className="tp">
      <span className="tp-vol">Volume {b.roman}</span>
      <span className="tp-title" style={{ fontFamily: b.face }}>
        {b.title}
      </span>
      <span className="tp-sub">{b.subtitle}</span>
      <span className="tp-rule" />
      <span className="tp-author">Rishit Verma</span>
      <span className="tp-press">press.rishit · {editionRange(e)}</span>
    </div>
  );
}

export function Endpaper({ b }: { b: Book }) {
  return (
    <div className="ep">
      <div className="ep-plate">
        <span className="ep-ex">Ex libris</span>
        <span className="ep-mark">r.</span>
        <span className="ep-name">press.rishit</span>
        <span className="ep-no">No. {b.roman}</span>
      </div>
    </div>
  );
}
