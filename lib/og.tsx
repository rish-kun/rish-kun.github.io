import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue } from "@/lib/kit/looks";
import { OG_HUES, OG_INK as INK, alpha } from "@/lib/og-palette";

/**
 * Open Graph images, drawn at build time in the site's night look: the
 * near-black canvas, a soft light in the page's own hue at the top left
 * (a second hue at the top right when the page has two), a faint grid
 * under it, and the line of light along the top edge. Used by
 * app/og.png, app/projects/og.png and app/projects/[slug]/og.png.
 */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * The glyphs an image can carry, on the kit's 16px grid. Copied from
 * components/kit/Icon.tsx, because the renderer takes its stroke from
 * attributes, not from the kit's stylesheet. Keep the two in step.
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
  file: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3" />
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

export interface OgTile {
  /** A kit glyph name (see GLYPHS above). */
  icon: string;
  hue: Hue;
}

export interface OgCell {
  value: string;
  label: string;
}

interface OgOptions {
  /** Small line above the title, e.g. "Project". */
  section?: string;
  title: string;
  /** One line under the title. */
  sub?: string;
  /** Path shown bottom right, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** The page's hue: the light at the top left. Default grey, a neutral light. */
  hue?: Hue;
  /** A second light at the top right (Home and Projects blend the two flagships). */
  hue2?: Hue;
  /** The page's glyph, on a tile in its hue, beside the section line. */
  icon?: string;
  /** A row of glyph tiles under the title, each in its own hue (the projects index). */
  tiles?: OgTile[];
  /** Up to three numbers in a strip. Only numbers the page itself shows. */
  cells?: OgCell[];
}

/** A glyph on its tinted tile, as the kit's PageIcon draws it. */
function Tile({ icon, hue, size }: OgTile & { size: number }) {
  const c = OG_HUES[hue];
  const glyph = Math.round(size * 0.56);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.27),
        background: c.chip,
      }}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 16 16"
        fill="none"
        stroke={c.ink}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[icon] ?? GLYPHS.file}
      </svg>
    </div>
  );
}

const GRID = 48;
const GRID_LINE = "rgba(255, 255, 255, 0.05)";

/** The atmosphere: grid, then the lights over it, then the line of light on the top edge. */
function Backdrop({ hue, hue2 }: { hue: Hue; hue2?: Hue }) {
  const a = OG_HUES[hue].glow;
  const b = OG_HUES[hue2 ?? hue].glow;
  const { width: W, height: H } = OG_SIZE;
  const cols = Array.from({ length: Math.floor(W / GRID) }, (_, i) => (i + 1) * GRID);
  const rows = Array.from({ length: Math.floor(H / GRID) }, (_, i) => (i + 1) * GRID);
  return (
    <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: W, height: H }}>
      {cols.map((x) => (
        <div key={`c${x}`} style={{ position: "absolute", left: x, top: 0, width: 1, height: H, background: GRID_LINE }} />
      ))}
      {rows.map((y) => (
        <div key={`r${y}`} style={{ position: "absolute", left: 0, top: y, width: W, height: 1, background: GRID_LINE }} />
      ))}
      {/* The grid fades out down the page, as it does behind a page header. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          backgroundImage: `linear-gradient(to bottom, ${alpha(INK.bg, 0)} 0%, ${alpha(INK.bg, 0.7)} 45%, ${INK.bg} 80%)`,
        }}
      />
      {/* Two soft lights centred on the top edge, the second smaller and fainter. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          backgroundImage: `radial-gradient(ellipse 780px 440px at 270px 0px, ${alpha(a, 0.3)} 0%, ${alpha(a, 0.11)} 36%, ${alpha(a, 0)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          backgroundImage: `radial-gradient(ellipse 540px 340px at 1030px 0px, ${alpha(b, 0.24)} 0%, ${alpha(b, 0.08)} 36%, ${alpha(b, 0)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: 2,
          backgroundImage: `linear-gradient(to right, ${alpha(a, 0.15)} 0%, ${alpha(a, 0.9)} 22%, ${alpha(b, 0.9)} 86%, ${alpha(b, 0.3)} 100%)`,
        }}
      />
    </div>
  );
}

export async function ogImage({ section, title, sub, path = "/", hue = "grey", hue2, icon, tiles = [], cells = [] }: OgOptions) {
  const avatar = await readFile(join(process.cwd(), "public/img/rishit-avatar.jpg"));
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  // A short title is a name; it gives way a little when a strip of numbers shares the image.
  const size = title.length > 70 ? 50 : title.length > 44 ? 58 : title.length > 28 ? 68 : cells.length ? 74 : 84;
  const ink = OG_HUES[hue].ink;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          background: INK.bg,
          color: INK.text,
        }}
      >
        <Backdrop hue={hue} hue2={hue2} />

        <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", padding: "56px 64px 44px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={52} height={52} alt="" style={{ borderRadius: 14, border: `1px solid ${INK.lineStrong}` }} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
              <div style={{ fontSize: 25, letterSpacing: "-0.02em" }}>{site.name}</div>
              <div style={{ fontSize: 19, color: INK.text2, marginTop: 1 }}>{site.focus}</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
            {(section || icon) && (
              <div style={{ display: "flex", alignItems: "center", fontSize: 23, color: ink, marginBottom: 18 }}>
                {icon && (
                  <div style={{ display: "flex", marginRight: 16 }}>
                    <Tile icon={icon} hue={hue} size={44} />
                  </div>
                )}
                {section}
              </div>
            )}
            <div style={{ fontSize: size, lineHeight: 1.12, letterSpacing: "-0.035em", maxWidth: 1040 }}>{title}</div>
            {sub && (
              <div style={{ fontSize: 27, lineHeight: 1.35, letterSpacing: "-0.01em", color: INK.text2, marginTop: 14, maxWidth: 1072 }}>
                {sub}
              </div>
            )}
            {tiles.length > 0 && (
              <div style={{ display: "flex", marginTop: 34 }}>
                {tiles.map((t, i) => (
                  <div key={t.icon} style={{ display: "flex", marginLeft: i ? 14 : 0 }}>
                    <Tile {...t} size={58} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {cells.length > 0 && (
            <div
              style={{
                display: "flex",
                border: `1px solid ${INK.lineStrong}`,
                borderRadius: 14,
                background: alpha(INK.raise, 0.72),
                marginBottom: 26,
              }}
            >
              {cells.slice(0, 3).map((c, i) => (
                <div
                  key={c.value + c.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    padding: "15px 22px 17px",
                    borderLeft: i ? `1px solid ${INK.lineStrong}` : "none",
                  }}
                >
                  <div style={{ fontSize: 30, letterSpacing: "-0.03em" }}>{c.value}</div>
                  <div style={{ fontSize: 17, lineHeight: 1.3, color: INK.text2, marginTop: 4 }}>{c.label}</div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: `1px solid ${INK.lineStrong}`,
              paddingTop: 18,
              fontSize: 20,
              color: INK.text3,
            }}
          >
            <div>{site.school}</div>
            <div>{`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
