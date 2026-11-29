import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue } from "@/lib/kit/looks";

/**
 * Open Graph images, drawn at build time in the site's own look: a white
 * page, ink type, hairlines, and the page's atmosphere: one light in the
 * page's own hue (the same hue its <Page light> uses), above the top right,
 * over the site's graph paper, whose lines take the hue where the light
 * falls. A project's or a research entry's image carries its glyph tile. No
 * cover drawings and nothing the pages don't say.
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

/** The site's vermilion (--accent) and the plain light (--light-plain), light theme, from app/globals.css. */
const ACCENT = "#d2401f";
const PLAIN = "#4d515c";

/** The light palettes from components/kit/kit.css: the atmosphere's light, the tile's fill, the glyph's ink. */
const PALETTE: Record<Hue, { glow: string; chip: string; ink: string }> = {
  grey: { glow: "#8c8a84", chip: "#ecebe7", ink: "#55534d" },
  clay: { glow: "#d9733a", chip: "#f5e6da", ink: "#8a4520" },
  amber: { glow: "#e0a91c", chip: "#f6ebc8", ink: "#74540a" },
  green: { glow: "#2fae6a", chip: "#dcefe1", ink: "#1d6a43" },
  teal: { glow: "#18a8a6", chip: "#d6eeed", ink: "#11636a" },
  blue: { glow: "#3b7ddb", chip: "#dde8f8", ink: "#24568f" },
  violet: { glow: "#7a5ee6", chip: "#e9e4f8", ink: "#5444a6" },
  rose: { glow: "#e04c82", chip: "#f8e0e8", ink: "#9a3257" },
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
  /** The page's light: the same one hue as its <Page light>. Default: grey, the plain light. */
  light?: Hue | "accent";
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

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** Where the light is: above the top right of the text block, as on the pages. */
const LAMP = { x: 992, y: 22 };
/**
 * The light's falloff from its centre (0) to its edge (1): a tight heart and a long tail, the
 * shape of `.mesh i` in globals.css. Sampled finely, because this renderer shows a ring wherever
 * a gradient's slope changes. The wash, then the wider reach of the lit lines.
 */
const sample = (f: (t: number) => number): [number, number][] =>
  Array.from({ length: 25 }, (_, i) => [i === 24 ? 0 : f(i / 24), i / 24]);
const WASH = sample((t) => Math.exp(-3.2 * t ** 1.25) * (1 - t ** 3));
const REACH = sample((t) => Math.exp(-4.24 * t ** 1.19) * (1 - t ** 4));
const WASH_R = 600;
const REACH_R = 1180;
/** --mesh-a, --grid-a, and the plain light's shares of them (--plain-wash, --grid-plain). */
const WASH_PEAK = 0.14;
const LIT_PEAK = 0.38;
const PLAIN_WASH = 0.3;
const PLAIN_LIT = 0.7;

/**
 * The wash: the light as a circle that has faded out by WASH_R. The stops are
 * in pixels, so the light never shows the edge of a box.
 */
function Light({ color, plain }: { color: string; plain: boolean }) {
  const k = WASH_PEAK * (plain ? PLAIN_WASH : 1);
  const stops = WASH.map(([a, at]) => `${rgba(color, +(a * k).toFixed(4))} ${Math.round(WASH_R * at)}px`).join(", ");
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        backgroundImage: `radial-gradient(circle at ${LAMP.x}px ${LAMP.y}px, ${stops})`,
      }}
    />
  );
}

/*
 * The graph paper of `.mesh-grid` in globals.css, at the image's scale. The text block is 1072
 * wide: 8 major columns of 134, each 4 cells of 33.5 (a minor line is drawn on the nearest whole
 * pixel). The origin is the block's top left corner, so both of its edges are major lines.
 */
const CELL = 33.5;
const ORIGIN = { x: 64, y: 56 };
const gx = (col: number) => ORIGIN.x + Math.round(col * CELL);
const gy = (row: number) => ORIGIN.y + Math.round(row * CELL);
/** Cells that hold the light, as [column, row, strength]: a few beside the lamp, fainter further out. All clear of the name block and the title. */
const LIT: [number, number, number][] = [
  [20, 0, 0.3],
  [23, -1, 0.3],
  [26, 0, 0.4],
  [29, -1, 0.3],
  [31, 1, 0.3],
];

/**
 * The paper under the light: a second, stronger and wider copy of the light seen only through a
 * mask of grid lines and a few cells, over a whisper of ink, fading out above the title. The
 * plain light lifts a line less and fills no cells, as on the pages.
 */
function Paper({ color, plain }: { color: string; plain: boolean }) {
  const { width: W, height: H } = OG_SIZE;
  const cols = Array.from({ length: 37 }, (_, i) => i - 2).filter((c) => gx(c) >= 0 && gx(c) < W);
  const rows = Array.from({ length: 14 }, (_, i) => i - 2).filter((r) => gy(r) >= 0 && gy(r) < 320);
  const major = (n: number) => n % 4 === 0;
  const peak = LIT_PEAK * (plain ? PLAIN_LIT : 1);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="og-lamp" gradientUnits="userSpaceOnUse" cx={LAMP.x} cy={LAMP.y} r={REACH_R}>
          {REACH.map(([a, at]) => (
            <stop key={at} offset={at.toFixed(4)} stopColor={color} stopOpacity={(peak * a).toFixed(4)} />
          ))}
        </radialGradient>
        <linearGradient id="og-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="310">
          <stop offset="0.16" stopColor="#fff" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="og-paper" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <g fill="url(#og-fade)">
            {cols.map((c) => (
              <rect key={`c${c}`} x={gx(c) - 1} y="0" width="1" height="320" fillOpacity={major(c) ? 1 : 0.5} />
            ))}
            {rows.map((r) => (
              <rect key={`r${r}`} x="0" y={gy(r) - 1} width={W} height="1" fillOpacity={major(r) ? 1 : 0.5} />
            ))}
            {!plain &&
              LIT.map(([c, r, a]) => (
                <rect
                  key={`l${c}.${r}`}
                  x={gx(c)}
                  y={gy(r)}
                  width={gx(c + 1) - gx(c) - 1}
                  height={gy(r + 1) - gy(r) - 1}
                  fillOpacity={a}
                />
              ))}
          </g>
        </mask>
      </defs>
      <g mask="url(#og-paper)">
        <rect width={W} height={H} fill={INK} fillOpacity="0.03" />
        <rect width={W} height={H} fill="url(#og-lamp)" />
      </g>
    </svg>
  );
}

export async function ogImage({ section, title, lede, path = "/", cells = [], light = "grey", glyph }: OgOptions) {
  const [avatar, [regular, bold, fallback]] = await Promise.all([asset("public/img/rishit-avatar.jpg"), loadFonts()]);
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 70 ? 48 : title.length > 44 ? 56 : title.length > 26 ? 64 : 72;
  const plain = light === "grey";
  const color = light === "accent" ? ACCENT : plain ? PLAIN : PALETTE[light].glow;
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
        <Light color={color} plain={plain} />
        <Paper color={color} plain={plain} />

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
