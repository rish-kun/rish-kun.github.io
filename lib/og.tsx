import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue } from "@/lib/kit/looks";

/**
 * Open Graph images, drawn at build time in the site's own look: a white
 * page, ink type, hairlines, and the site's atmosphere: one soft graphite
 * light over graph paper, whose lines are pencil lines where it falls. It
 * has no hue, as on the pages; the only colour is a project's or a research
 * entry's own glyph tile. No cover drawings and nothing the pages don't say.
 *
 * Type is the site's own face, Instrument Sans, read from lib/og-fonts/
 * (static Regular and Bold, SIL Open Font License; the renderer can't use
 * the variable font the pages load). Bold stands in for the site's 600.
 *
 * Used by app/og.png, app/projects/og.png, app/projects/[slug]/og.png,
 * app/research/og.png and app/research/[slug]/og.png.
 */
export const OG_SIZE = { width: 1200, height: 630 };

/* The light theme's tokens (app/globals.css). An image can't read CSS variables. */
const BG = "#ffffff";
const INK = "#111216";
const INK_2 = "#50535b";
const INK_3 = "#64676f";
const LINE = "#e9e9ec";
const INSET = "#f1f1f3";
/** The one light on the paper: --light in globals.css. Graphite; it has no hue. */
const GRAPHITE = "#1f2228";

/** The light palettes from components/kit/kit.css: a glyph tile's fill and the glyph's ink. */
const PALETTE: Record<Hue, { chip: string; ink: string }> = {
  grey: { chip: "#ecebe7", ink: "#55534d" },
  clay: { chip: "#f5e6da", ink: "#8a4520" },
  amber: { chip: "#f6ebc8", ink: "#74540a" },
  green: { chip: "#dcefe1", ink: "#1d6a43" },
  teal: { chip: "#d6eeed", ink: "#11636a" },
  blue: { chip: "#dde8f8", ink: "#24568f" },
  violet: { chip: "#e9e4f8", ink: "#5444a6" },
  rose: { chip: "#f8e0e8", ink: "#9a3257" },
};

/**
 * The glyphs an image can show, on the kit's 16px grid. Copied from
 * components/kit/Icon.tsx, because the image renderer takes plain SVG and
 * can't use the kit's stylesheet. If a project's glyph changes there, change it here.
 */
const GLYPHS: Record<string, ReactNode> = {
  projects: (
    <>
      <rect x="2.5" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="2.5" y="8.9" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="8.9" width="4.6" height="4.6" rx="1" />
    </>
  ),
  research: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  flask: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  note: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3M5.8 8.5h4.4M5.8 10.8h3" />
    </>
  ),
  "p-bars": <path d="M3 12.5V9M6.3 12.5V5.5M9.7 12.5V7.5M13 12.5V3.5" />,
  "p-rows": (
    <>
      <rect x="2.5" y="3" width="11" height="2.7" rx=".8" />
      <rect x="2.5" y="6.65" width="11" height="2.7" rx=".8" />
      <rect x="2.5" y="10.3" width="11" height="2.7" rx=".8" />
      <path d="M6.2 3v2.7M9.8 3v2.7M6.2 6.65v2.7" />
    </>
  ),
  "p-ticket": (
    <>
      <path d="M2.5 5.2a.7.7 0 0 1 .7-.7h9.6a.7.7 0 0 1 .7.7v1.5a1.3 1.3 0 0 0 0 2.6v1.5a.7.7 0 0 1-.7.7H3.2a.7.7 0 0 1-.7-.7V9.3a1.3 1.3 0 0 0 0-2.6z" />
      <path d="M9.8 5v.8M9.8 7.6v.8M9.8 10.2v.8" />
    </>
  ),
  "p-building": (
    <path d="M3.5 13.5V3.2a.7.7 0 0 1 .7-.7h7.6a.7.7 0 0 1 .7.7v10.3M2.5 13.5h11M6 5.5h1M9 5.5h1M6 8h1M9 8h1M7 13.5v-2.6h2v2.6" />
  ),
  "p-loop": (
    <>
      <path d="M12.6 6.2A5 5 0 0 0 3.4 6M3.4 9.8a5 5 0 0 0 9.2.2" />
      <path d="M12.9 3.4v2.9H10M3.1 12.6V9.7H6" />
    </>
  ),
  "p-wave": <path d="M2.8 8v.01M5 6v4M7.2 3.8v8.4M9.4 5.6v4.8M11.6 7v2M13.6 8v.01" />,
  "p-check": (
    <>
      <path d="M3 4.5h6M3 8h4.5M3 11.5h5" />
      <path d="m10.2 8.3 1.5 1.5 2.5-3" />
    </>
  ),
  "p-lane": (
    <>
      <path d="M2.5 4.5h11M2.5 8h4.6M10.2 8h3.3M2.5 11.5h11" />
      <path d="m7.4 6.6 1.6 1.4-1.6 1.4" />
    </>
  ),
};

export interface OgCell {
  value: string;
  label: string;
}

interface OgOptions {
  /** Small line above the title, e.g. "Projects". */
  section?: string;
  title: string;
  /** One line under the title. */
  lede?: string;
  /** Path shown bottom right, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** Up to three numbers in a strip. */
  cells?: OgCell[];
  /** A glyph tile beside the section line. With a hue it is the project's own tile; without, a neutral one. */
  glyph?: { icon: string; hue?: Hue };
}

const asset = (path: string) => readFile(join(process.cwd(), path));

/**
 * Read once per build, not once per image. The third face is the renderer's
 * own bundled one, kept as a fallback for the one glyph these static
 * Instrument Sans files lack (the rupee sign); if a Next upgrade moves it,
 * the images still render without it.
 */
let fonts: Promise<[Buffer, Buffer, Buffer | null]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    asset("lib/og-fonts/InstrumentSans-Regular.ttf"),
    asset("lib/og-fonts/InstrumentSans-Bold.ttf"),
    asset("node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf").catch(() => null),
  ]));

/**
 * The light: a circle centred at (x, y) that has faded out by `r`, in graphite, with the same
 * falloff as `.mesh i` in globals.css. It rests a third of the way across, above the title's
 * first words, as on the pages. It is drawn twice: a wash at --mesh-a (4.5%) that eases out
 * downwards by WASH_END, and a stronger copy seen only through the paper's lines.
 */
const LIGHT = { x: 400, y: 56, r: 640 };
const WASH = 0.045;
const WASH_END = 440;
/** A lit line's strength at the heart of the light (--grid-a; a touch firmer, since an image is shown small), and an unlit line's (--grid-rest). */
const LIT_PEAK = 0.44;
const REST = 0.025;
/** The light's falloff, as [offset, share of its peak]. */
const FALLOFF = [
  [0, 1],
  [0.4, 0.56],
  [0.72, 0.16],
  [1, 0],
];

/*
 * The graph paper of `.mesh-grid` in globals.css, at the image's scale. The text block is 1072
 * wide: 8 major columns of 134, each 4 cells of 33.5 (a minor line is drawn on the nearest whole
 * pixel). The origin is the block's top left corner, so both of its edges are major lines.
 */
const CELL = 33.5;
const ORIGIN = { x: 64, y: 56 };
const gx = (col: number) => ORIGIN.x + Math.round(col * CELL);
const gy = (row: number) => ORIGIN.y + Math.round(row * CELL);
/** Cells that hold the light, as [column, row, strength of the pencil]. Each is hatched; all are clear of the name block and the title, and one shows only as far as the light reaches it. */
const LIT: [number, number, number][] = [
  [5, -1, 0.9],
  [10, 0, 0.55],
  [19, -1, 0.6],
  [21, 1, 0.9],
  [28, 0, 0.8],
  [31, -1, 0.55],
];
/** Where the paper ends, and how much of it is left at a height: the fade of #og-fade below. */
const PAPER_END = 310;
const fadeAt = (y: number) => {
  const t = y / PAPER_END;
  const stops = [
    [0.16, 1],
    [0.4, 0.7],
    [0.7, 0.3],
    [1, 0],
  ];
  if (t <= stops[0][0]) return 1;
  for (let i = 1; i < stops.length; i++) {
    const [t0, a0] = stops[i - 1];
    const [t1, a1] = stops[i];
    if (t <= t1) return a0 + ((a1 - a0) * (t - t0)) / (t1 - t0);
  }
  return 0;
};

/**
 * The atmosphere: the wash, and over it the paper: a second, stronger copy of the light seen only
 * through a mask of grid lines and a few hatched cells, over a whisper of ink, fading out above
 * the title.
 */
function Paper() {
  const { width: W, height: H } = OG_SIZE;
  const cols = Array.from({ length: 37 }, (_, i) => i - 2).filter((c) => gx(c) >= 0 && gx(c) < W);
  const rows = Array.from({ length: 14 }, (_, i) => i - 2).filter((r) => gy(r) >= 0 && gy(r) < 320);
  const major = (n: number) => n % 4 === 0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        {[
          ["og-wash", WASH] as const,
          ["og-light", LIT_PEAK] as const,
        ].map(([id, peak]) => (
          <radialGradient key={id} id={id} gradientUnits="userSpaceOnUse" cx={LIGHT.x} cy={LIGHT.y} r={LIGHT.r}>
            {FALLOFF.map(([at, k]) => (
              <stop key={at} offset={at} stopColor={GRAPHITE} stopOpacity={peak * k} />
            ))}
          </radialGradient>
        ))}
        {/* The wash eases out downwards, like --mesh-down on the pages, so the pool never shows its lower rim. */}
        <linearGradient id="og-down" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={WASH_END}>
          <stop offset="0.12" stopColor="#fff" />
          <stop offset="0.44" stopColor="#fff" stopOpacity="0.62" />
          <stop offset="0.76" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="og-wash-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect width={W} height={WASH_END} fill="url(#og-down)" />
        </mask>
        <linearGradient id="og-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={PAPER_END}>
          <stop offset="0.16" stopColor="#fff" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* Pencil hatching: diagonal strokes 6px apart, the image's scale of the pages' 4px. */}
        <pattern id="og-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="6" height="1.5" fill="#fff" />
        </pattern>
        <mask id="og-paper" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <g fill="url(#og-fade)">
            {cols.map((c) => (
              <rect key={`c${c}`} x={gx(c) - 1} y="0" width="1" height="320" fillOpacity={major(c) ? 1 : 0.5} />
            ))}
            {rows.map((r) => (
              <rect key={`r${r}`} x="0" y={gy(r) - 1} width={W} height="1" fillOpacity={major(r) ? 1 : 0.5} />
            ))}
          </g>
          {LIT.map(([c, r, a]) => (
            <rect
              key={`l${c}.${r}`}
              x={gx(c)}
              y={gy(r)}
              width={gx(c + 1) - gx(c) - 1}
              height={gy(r + 1) - gy(r) - 1}
              fill="url(#og-hatch)"
              fillOpacity={a * fadeAt(gy(r) + CELL / 2)}
            />
          ))}
          {/* Behind the identity block the lines step down, so its small text keeps AA (≥ 4.5:1) where a line crosses it. */}
          <rect x={gx(0)} y={gy(0)} width={gx(14) - gx(0) - 1} height={gy(2) - gy(0) - 1} fill="#000" fillOpacity={0.85} />
        </mask>
      </defs>
      <rect width={W} height={H} fill="url(#og-wash)" mask="url(#og-wash-mask)" />
      <g mask="url(#og-paper)">
        <rect width={W} height={H} fill={INK} fillOpacity={REST} />
        <rect width={W} height={H} fill="url(#og-light)" />
      </g>
    </svg>
  );
}

export async function ogImage({ section, title, lede, path = "/", cells = [], glyph }: OgOptions) {
  const [avatar, [regular, bold, fallback]] = await Promise.all([asset("public/img/rishit-avatar.jpg"), loadFonts()]);
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 70 ? 48 : title.length > 44 ? 56 : title.length > 26 ? 64 : 72;
  const tile = glyph?.hue ? PALETTE[glyph.hue] : { chip: INSET, ink: INK_2 };

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: BG,
          color: INK,
          fontFamily: "Instrument Sans",
          padding: "56px 64px 48px",
        }}
      >
        <Paper />

        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={56} height={56} alt="" style={{ borderRadius: 15 }} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
            <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: "-0.018em" }}>{site.name}</div>
            <div style={{ fontSize: 20, color: INK_2, marginTop: 3 }}>{site.focus}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {section && (
            <div style={{ display: "flex", alignItems: "center", fontSize: 23, color: INK_2, marginBottom: 18 }}>
              {glyph && GLYPHS[glyph.icon] && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 46,
                    height: 46,
                    marginRight: 16,
                    borderRadius: 13,
                    background: tile.chip,
                  }}
                >
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke={tile.ink}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {GLYPHS[glyph.icon]}
                  </svg>
                </div>
              )}
              {section}
            </div>
          )}
          <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.034em", maxWidth: 1040 }}>
            {title}
          </div>
          {lede && (
            <div style={{ fontSize: 27, lineHeight: 1.36, letterSpacing: "-0.012em", color: INK_2, marginTop: 16, maxWidth: 1072 }}>
              {lede}
            </div>
          )}
        </div>

        {cells.length > 0 && (
          <div
            style={{
              display: "flex",
              border: `1px solid ${LINE}`,
              borderRadius: 14,
              background: BG,
              marginBottom: 26,
            }}
          >
            {cells.slice(0, 3).map((cell, i) => (
              <div
                key={cell.value + cell.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "14px 22px 16px",
                  borderLeft: i ? `1px solid ${LINE}` : "none",
                }}
              >
                <div style={{ display: "flex", fontSize: 29, fontWeight: 700, letterSpacing: "-0.024em" }}>
                  {cell.value.split(/(₹)/).map((part, n) =>
                    // The rupee sign comes from the fallback face, which has no bold: a hairline stroke brings it up to the digits' weight.
                    part === "₹" ? (
                      <span key={n} style={{ WebkitTextStroke: `1.1px ${INK}`, marginRight: 1 }}>
                        {part}
                      </span>
                    ) : (
                      part && <span key={n}>{part}</span>
                    ),
                  )}
                </div>
                <div style={{ fontSize: 17, lineHeight: 1.32, color: INK_3, marginTop: 5 }}>{cell.label}</div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${LINE}`,
            paddingTop: 18,
            fontSize: 20,
            color: INK_3,
          }}
        >
          <div>{site.school}</div>
          <div>{`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Instrument Sans", data: regular, weight: 400, style: "normal" },
        { name: "Instrument Sans", data: bold, weight: 700, style: "normal" },
        ...(fallback ? [{ name: "Fallback", data: fallback, weight: 400 as const, style: "normal" as const }] : []),
      ],
    },
  );
}
