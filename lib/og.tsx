import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue, Look } from "@/lib/kit/looks";

/**
 * Open Graph images, drawn at build time in the site's own look: white
 * paper, the drafting grid, ink type, and the page's icon on its tile.
 * A project's or a research entry's hue appears only on that tile.
 * Used by app/og.png, app/projects/og.png, app/projects/[slug]/og.png and
 * app/research/[slug]/og.png.
 *
 * The colours are the light theme's tokens from app/globals.css and the
 * light palettes from components/kit/kit.css, written out because an
 * image has no stylesheet. Keep them in step with those two files.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#14161b";
const INK_2 = "#4f5560";
const INK_3 = "#646a76";
const LINE = "#e4e7ec";
const LINE_STRONG = "#c9ced7";
const INSET = "#eef0f4";
const ACCENT_TEXT = "#1a3fae";
/** --accent (#1f4acc) at the strengths of --grid-minor and --grid-major. */
const GRID_MINOR = "rgba(31, 74, 204, 0.06)";
const GRID_MAJOR = "rgba(31, 74, 204, 0.12)";

/** Tile fill (--kit-<hue>-chip) and glyph colour (--kit-<hue>-3). */
const TILE: Record<Hue, { fill: string; ink: string }> = {
  grey: { fill: "#ecebe7", ink: "#55534d" },
  clay: { fill: "#f5e6da", ink: "#8a4520" },
  amber: { fill: "#f6ebc8", ink: "#74540a" },
  green: { fill: "#dcefe1", ink: "#1d6a43" },
  teal: { fill: "#d6eeed", ink: "#11636a" },
  blue: { fill: "#dde8f8", ink: "#24568f" },
  violet: { fill: "#e9e4f8", ink: "#5444a6" },
  rose: { fill: "#f8e0e8", ink: "#9a3257" },
};

/**
 * The glyphs a share image can show, copied from components/kit/Icon.tsx
 * (16px grid, stroked). That file imports the kit stylesheet, which an
 * image route can't load, so the paths are repeated here.
 */
const GLYPH: Record<string, ReactNode> = {
  home: <path d="M2.5 7.2 8 2.8l5.5 4.4V13a.5.5 0 0 1-.5.5H9.8V9.6H6.2v3.9H3a.5.5 0 0 1-.5-.5z" />,
  projects: (
    <>
      <rect x="2.5" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="2.5" y="8.9" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="8.9" width="4.6" height="4.6" rx="1" />
    </>
  ),
  file: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3" />
    </>
  ),
  note: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3M5.8 8.5h4.4M5.8 10.8h3" />
    </>
  ),
  flask: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  research: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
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
  /** Path shown bottom right, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** Up to three numbers in a strip. */
  cells?: OgCell[];
  /**
   * The page's icon, on its tile beside the section line. Pass a project's
   * or entry's look (lookOfProject, lookOfResearch) to draw the tile in its
   * hue; pass an icon alone for a neutral tile.
   */
  tile?: { icon: Look["icon"]; hue?: Hue };
}

/** The drafting grid: a fine line every 24px, a heavier one every fifth. */
function gridPaths() {
  const { width, height } = OG_SIZE;
  const step = 24;
  let minor = "";
  let major = "";
  for (let x = step, n = 1; x < width; x += step, n++) {
    const d = `M${x + 0.5} 0V${height}`;
    if (n % 5 === 0) major += d;
    else minor += d;
  }
  for (let y = step, n = 1; y < height; y += step, n++) {
    const d = `M0 ${y + 0.5}H${width}`;
    if (n % 5 === 0) major += d;
    else minor += d;
  }
  return { minor, major };
}

/** A registration mark, as on the corner of every sheet on the site. */
function Mark({ left, top }: { left: number; top: number }) {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" style={{ position: "absolute", left, top }}>
      <path d="M8.5 0v17M0 8.5h17" stroke={LINE_STRONG} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export async function ogImage({ section, title, path = "/", cells = [], tile }: OgOptions) {
  const avatar = await readFile(join(process.cwd(), "public/img/rishit-avatar.jpg"));
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 70 ? 50 : title.length > 44 ? 58 : 68;
  const grid = gridPaths();
  const tone = tile?.hue ? TILE[tile.hue] : { fill: INSET, ink: INK_2 };

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: INK,
          padding: "56px 64px 48px",
        }}
      >
        <svg
          width={OG_SIZE.width}
          height={OG_SIZE.height}
          viewBox={`0 0 ${OG_SIZE.width} ${OG_SIZE.height}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <path d={grid.minor} stroke={GRID_MINOR} strokeWidth="1" fill="none" />
          <path d={grid.major} stroke={GRID_MAJOR} strokeWidth="1" fill="none" />
        </svg>
        {/* The grid fades out down the sheet, as it does behind every page header. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: OG_SIZE.width,
            height: OG_SIZE.height,
            display: "flex",
            backgroundImage:
              "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 38%, rgba(255,255,255,1) 86%)",
          }}
        />
        <Mark left={OG_SIZE.width - 41} top={24} />
        <Mark left={24} top={OG_SIZE.height - 41} />

        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={56} height={56} alt="" style={{ borderRadius: 14 }} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
            <div style={{ fontSize: 26, letterSpacing: "-0.02em" }}>{site.name}</div>
            <div style={{ fontSize: 20, color: INK_2, marginTop: 2 }}>{site.focus}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {(section || tile) && (
            <div style={{ display: "flex", alignItems: "center", fontSize: 24, color: INK_2, marginBottom: 20 }}>
              {tile && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 46,
                    height: 46,
                    marginRight: 16,
                    borderRadius: 12,
                    background: tone.fill,
                  }}
                >
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke={tone.ink}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {GLYPH[tile.icon] ?? GLYPH.file}
                  </svg>
                </div>
              )}
              {section}
            </div>
          )}
          <div style={{ fontSize: size, lineHeight: 1.14, letterSpacing: "-0.035em", maxWidth: 1020 }}>{title}</div>
        </div>

        {cells.length > 0 && (
          <div
            style={{
              display: "flex",
              border: `1px solid ${LINE_STRONG}`,
              borderRadius: 10,
              background: "#ffffff",
              marginBottom: 28,
            }}
          >
            {cells.slice(0, 3).map((c, i) => (
              <div
                key={c.value + c.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "16px 22px 18px",
                  borderLeft: i ? `1px solid ${LINE}` : "none",
                }}
              >
                <div style={{ fontSize: 30, letterSpacing: "-0.03em" }}>{c.value}</div>
                <div style={{ fontSize: 17, lineHeight: 1.3, color: INK_3, marginTop: 4 }}>{c.label}</div>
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
          <div style={{ color: ACCENT_TEXT }}>{`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
