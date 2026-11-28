import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

/**
 * Open Graph images, drawn at build time in the site's own look: the dark
 * page with its faint grid and one soft glow, light type, hairlines, and a
 * single green node. Used by app/og.png/route.tsx and the projects routes.
 *
 * These are the dark values of the tokens in app/globals.css. An image
 * cannot read CSS variables, so they are repeated here: keep them in step.
 * The type is the renderer's built-in face, because the site's fonts are
 * not available as files at build time.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const BG = "#08090a"; // --bg
const SUBTLE = "#0c0e0e"; // --bg-subtle
const LINE = "#1c2021"; // --line
const LINE_STRONG = "#2e3436"; // --line-strong
const INK = "#edefee"; // --text
const INK_2 = "#a6aca9"; // --text-2
const INK_3 = "#868d8a"; // --text-3
const ACCENT = "#4ade91"; // --accent
const GRID = "rgba(255, 255, 255, 0.04)"; // --grid
const GLOW = "rgba(74, 222, 145, 0.11)"; // --glow, a little stronger for a small image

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
}

export async function ogImage({ section, title, path = "/", cells = [] }: OgOptions) {
  const avatar = await readFile(join(process.cwd(), "public/img/rishit-avatar.jpg"));
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 70 ? 50 : title.length > 44 ? 58 : 68;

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
          padding: "52px 64px 44px",
        }}
      >
        {/* The backdrop of every page header: a 32px grid that fades out, under one soft glow. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            backgroundImage: `linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            backgroundImage: `radial-gradient(circle at 28% 0%, ${GLOW}, rgba(8, 9, 10, 0) 58%), linear-gradient(180deg, rgba(8, 9, 10, 0) 30%, ${BG} 88%)`,
          }}
        />

        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={56} height={56} alt="" style={{ borderRadius: 12 }} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
            <div style={{ fontSize: 26, letterSpacing: "-0.02em" }}>{site.name}</div>
            <div style={{ fontSize: 20, color: INK_2, marginTop: 2 }}>{site.focus}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {section && (
            <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: INK_2, marginBottom: 18 }}>
              {/* The lit square node of the changelog rail. */}
              <div style={{ width: 12, height: 12, borderRadius: 3, background: ACCENT, marginRight: 14 }} />
              {section}
            </div>
          )}
          <div style={{ fontSize: size, lineHeight: 1.14, letterSpacing: "-0.035em", maxWidth: 1040 }}>{title}</div>
        </div>

        {cells.length > 0 && (
          <div
            style={{
              display: "flex",
              border: `1px solid ${LINE_STRONG}`,
              borderRadius: 10,
              background: SUBTLE,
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
                  padding: "16px 22px 18px",
                  borderLeft: i ? `1px solid ${LINE_STRONG}` : "none",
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
            borderTop: `1px solid ${cells.length ? LINE : LINE_STRONG}`,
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
    OG_SIZE,
  );
}
