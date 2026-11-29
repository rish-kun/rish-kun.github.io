import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue, Look } from "@/lib/kit/looks";

/**
 * Open Graph images, drawn at build time in the site's own look: warm
 * paper, hairlines, ink type, one vermilion mark. A project's image is laid
 * out like its card: a band in the project's hue, then its tile and name,
 * one line, and its sourced numbers.
 * Used by app/og.png, app/projects/og.png and app/projects/[slug]/og.png.
 */
export const OG_SIZE = { width: 1200, height: 630 };

/* The light theme's tokens from app/globals.css. An image has one theme. */
const PAPER = "#faf9f6";
const SHEET = "#ffffff";
const PANEL = "#f4f2ed";
const INK = "#1b1a17";
const INK_2 = "#55524b";
const INK_3 = "#6b6860";
const LINE = "#e7e4dc";
const ACCENT = "#d2401f";

/** Per hue, the light palette's wash (-0) and mark (-3) from components/kit/kit.css. */
const HUES: Record<Hue, { wash: string; mark: string }> = {
  grey: { wash: "#f1f0ec", mark: "#55534d" },
  clay: { wash: "#f8eee5", mark: "#8a4520" },
  amber: { wash: "#f9f2dc", mark: "#74540a" },
  green: { wash: "#e9f4ec", mark: "#1d6a43" },
  teal: { wash: "#e6f3f2", mark: "#11636a" },
  blue: { wash: "#e9f0fa", mark: "#24568f" },
  violet: { wash: "#f0edfa", mark: "#5444a6" },
  rose: { wash: "#faecf1", mark: "#9a3257" },
};

/**
 * The eight project glyphs, as in components/kit/Icon.tsx (16px grid, round
 * caps). Copied because the image renderer takes plain SVG, not the site's
 * CSS-driven icon. A glyph missing here falls back to the file glyph.
 */
const GLYPHS: Record<string, ReactNode> = {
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
const FILE_GLYPH = (
  <>
    <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
    <path d="M9.3 2.7v3h3" />
  </>
);

export interface OgCell {
  value: string;
  label: string;
}

/** What a project's image shows in place of a title: its tile, name, alias and one line. */
export interface OgProject extends Look {
  name: string;
  /** CLI or binary name, set after the name. */
  alias?: string;
  /** One line under the name. */
  line: string;
}

interface OgOptions {
  /** Small line above the title, e.g. "Projects". */
  section?: string;
  title: string;
  /** Path shown bottom right, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** Up to three numbers in a strip. */
  cells?: OgCell[];
  /** Lays the image out as the project's card, in its hue. `title` is then unused. */
  project?: OgProject;
}

function Identity({ src }: { src: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {/* The photo sits in a white frame, as it does on Home. */}
      <div
        style={{
          display: "flex",
          padding: 4,
          borderRadius: 18,
          background: SHEET,
          border: `1px solid ${LINE}`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={52} height={52} alt="" style={{ borderRadius: 13 }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
        <div style={{ fontSize: 26, letterSpacing: "-0.02em" }}>{site.name}</div>
        <div style={{ fontSize: 20, color: INK_2, marginTop: 2 }}>{site.focus}</div>
      </div>
    </div>
  );
}

function Cells({ cells }: { cells: OgCell[] }) {
  if (!cells.length) return null;
  return (
    <div style={{ display: "flex", border: `1px solid ${LINE}`, borderRadius: 12, background: PANEL, marginBottom: 28 }}>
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
  );
}

function Foot({ path }: { path: string }) {
  return (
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
  );
}

export async function ogImage({ section, title, path = "/", cells = [], project }: OgOptions) {
  const avatar = await readFile(join(process.cwd(), "public/img/rishit-avatar.jpg"));
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;

  if (project) {
    const { wash, mark } = HUES[project.hue];
    const nameSize = project.name.length > 22 ? 56 : 66;
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER, color: INK }}>
          {/* The band: the project's wash, with a dot field in its mark that thins out towards the name. */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 148,
              padding: "0 64px",
              position: "relative",
              background: wash,
              borderBottom: `1px solid ${mark}1f`,
            }}
          >
            <svg width={1200} height={148} viewBox="0 0 1200 148" style={{ position: "absolute", left: 0, top: 0 }}>
              <defs>
                <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
                  <circle cx="11" cy="8" r="1.7" fill={mark} fillOpacity="0.26" />
                </pattern>
                <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0.38" stopColor={wash} stopOpacity="1" />
                  <stop offset="0.9" stopColor={wash} stopOpacity="0" />
                </linearGradient>
              </defs>
              <rect width="1200" height="148" fill="url(#dots)" />
              <rect width="1200" height="148" fill="url(#fade)" />
            </svg>
            <Identity src={src} />
            {section && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 40,
                  padding: "0 16px",
                  borderRadius: 10,
                  background: SHEET,
                  border: `1px solid ${mark}29`,
                  fontSize: 20,
                  color: mark,
                }}
              >
                {section}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "0 64px 44px" }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 76,
                    height: 76,
                    borderRadius: 20,
                    background: wash,
                    border: `1px solid ${mark}24`,
                    marginRight: 22,
                  }}
                >
                  <svg
                    width={42}
                    height={42}
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke={mark}
                    strokeWidth={1.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {GLYPHS[project.icon] ?? FILE_GLYPH}
                  </svg>
                </div>
                <div style={{ fontSize: nameSize, lineHeight: 1.1, letterSpacing: "-0.035em" }}>{project.name}</div>
                {project.alias && (
                  <div style={{ fontSize: 26, color: INK_3, marginLeft: 22, marginTop: 14 }}>{project.alias}</div>
                )}
              </div>
              <div style={{ fontSize: 30, lineHeight: 1.36, letterSpacing: "-0.012em", color: INK_2, marginTop: 20, maxWidth: 1010 }}>
                {project.line}
              </div>
            </div>
            <Cells cells={cells} />
            <Foot path={path} />
          </div>
        </div>
      ),
      OG_SIZE,
    );
  }

  const size = title.length > 70 ? 50 : title.length > 44 ? 58 : 68;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: PAPER,
          color: INK,
          padding: "56px 64px 44px",
        }}
      >
        <Identity src={src} />

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {section && (
            <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: INK_3, marginBottom: 18 }}>
              <div style={{ width: 4, height: 22, borderRadius: 2, background: ACCENT, marginRight: 14 }} />
              {section}
            </div>
          )}
          <div style={{ fontSize: size, lineHeight: 1.14, letterSpacing: "-0.035em", maxWidth: 1020 }}>{title}</div>
        </div>

        <Cells cells={cells} />
        <Foot path={path} />
      </div>
    ),
    OG_SIZE,
  );
}
