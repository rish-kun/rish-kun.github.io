import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue } from "@/lib/kit/looks";

/**
 * Open Graph images, drawn at build time in the site's own look: a white
 * page, ink type, hairlines, and the page's atmosphere as soft lights in
 * its hues (the same hues its <Page mesh> uses) with the site's registration
 * marks lit by them. A project's or a research entry's image carries its glyph tile. No cover drawings and nothing the
 * pages don't say.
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
  /** The page's atmosphere: the same one to three hues as its <Page mesh>. */
  mesh?: Hue[];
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

/**
 * One light of the mesh: a circle centred at (x, y) that has faded out by
 * `r`. Peak 14%, the same falloff as `.mesh i` in globals.css. The stops are
 * in pixels, so the light never shows the edge of a box.
 */
function Light({ hue, x, y, r, k = 1 }: { hue: Hue; x: number; y: number; r: number; k?: number }) {
  const c = PALETTE[hue].glow;
  const stop = (a: number, at: number) => `${rgba(c, a * k)} ${Math.round(r * at)}px`;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: OG_SIZE.width,
        height: OG_SIZE.height,
        backgroundImage: `radial-gradient(circle at ${x}px ${y}px, ${stop(0.14, 0)}, ${stop(0.078, 0.4)}, ${stop(0.022, 0.72)}, ${stop(0, 1)})`,
      }}
    />
  );
}

/* The image's padding. The renderer places an absolutely positioned child with offsets from the padding's inner corner. */
const PAD = { x: 64, y: 56 };

/* The three lights of an image: where each is in the image, how far it reaches, how strong it is. */
const LIGHTS = [
  { x: 250, y: 30, r: 540, k: 1 },
  { x: 730, y: -40, r: 560, k: 1 },
  { x: 1050, y: 40, r: 400, k: 0.85 },
];

/** A light's strength at a distance, as a share of its peak: the falloff of `.mesh i` (1, 0.56 at 40%, 0.16 at 72%, 0 at the rim). */
const falloff = (t: number) =>
  t >= 1 ? 0 : t >= 0.72 ? (0.16 * (1 - t)) / 0.28 : t >= 0.4 ? 0.56 - (0.4 * (t - 0.4)) / 0.32 : 1 - (0.44 * t) / 0.4;

/**
 * The site's registration marks (`.mesh-marks` in globals.css) at twice their
 * size, in the same staggered field: one "+" to a cell in every other cell,
 * the next row shifted by one cell. As on the pages, type has right of way:
 * the field is the row above the name, the row beside it, and a few marks
 * down each gutter, never under the type. A mark is the colour of the light
 * it lies in (half the light's hue at its heart) over a whisper of ink.
 */
function Marks({ hues }: { hues: Hue[] }) {
  const ARM = 8;
  const W = 2;
  /* 21 columns, from the middle of one gutter to the middle of the other; rows a cell apart, the first in the band above the name. */
  const COLS = 20;
  const cx = (i: number) => Math.round(PAD.x / 2 + (i * (OG_SIZE.width - PAD.x)) / COLS);
  const cy = (j: number) => PAD.y / 2 + j * PAD.y;
  /* The name and its line end near x = 365; the cell after them stays clear, as it does after a short line on a page. */
  const BESIDE_NAME = 9;
  const at: { x: number; y: number }[] = [];
  for (let i = 0; i <= COLS; i += 2) at.push({ x: cx(i), y: cy(0) });
  for (let i = BESIDE_NAME; i <= COLS; i += 2) at.push({ x: cx(i), y: cy(1) });
  for (const j of [2, 4]) at.push({ x: cx(0), y: cy(j) }, { x: cx(COLS), y: cy(j) });
  const ink = parseInt(INK.slice(1), 16);
  return (
    <>
      {at.map(({ x, y }) => {
        // Source-over, bottom to top: the ink, then each light.
        let a = 0.07;
        let rgb = [ink >> 16, (ink >> 8) & 255, ink & 255];
        LIGHTS.forEach((light, i) => {
          const n = parseInt(PALETTE[hues[i]].glow.slice(1), 16);
          const la = 0.5 * light.k * falloff(Math.hypot(x - light.x, y - light.y) / light.r);
          const out = la + a * (1 - la);
          rgb = [n >> 16, (n >> 8) & 255, n & 255].map((c, ch) => (c * la + rgb[ch] * a * (1 - la)) / out);
          a = out;
        });
        // The gutters thin out down the image, as the field does down a page.
        const fade = y <= cy(1) ? 1 : Math.max(0, 1 - (y - cy(1)) / 260);
        const background = `rgba(${rgb.map(Math.round).join(", ")}, ${(a * fade).toFixed(3)})`;
        // Three bars, so the centre is not painted twice: the upright, then the two arms beside it.
        const left = x - PAD.x - W / 2;
        const top = y - PAD.y - W / 2;
        return [
          <div key={`v${x}-${y}`} style={{ position: "absolute", left, top: top - ARM, width: W, height: 2 * ARM + W, background }} />,
          <div key={`l${x}-${y}`} style={{ position: "absolute", left: left - ARM, top, width: ARM, height: W, background }} />,
          <div key={`r${x}-${y}`} style={{ position: "absolute", left: left + W, top, width: ARM, height: W, background }} />,
        ];
      })}
    </>
  );
}

export async function ogImage({ section, title, lede, path = "/", cells = [], mesh = ["grey"], glyph }: OgOptions) {
  const [avatar, [regular, bold, fallback]] = await Promise.all([asset("public/img/rishit-avatar.jpg"), loadFonts()]);
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 70 ? 48 : title.length > 44 ? 56 : title.length > 26 ? 64 : 72;
  const [a = "grey", b = a, c = mesh.length > 1 ? a : b] = mesh;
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
          padding: `${PAD.y}px ${PAD.x}px 48px`,
        }}
      >
        {LIGHTS.map((light, i) => (
          <Light key={i} hue={[a, b, c][i]} {...light} />
        ))}
        <Marks hues={[a, b, c]} />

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
