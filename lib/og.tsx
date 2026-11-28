import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { addressOf } from "@/lib/handbook";

/**
 * Share images, drawn at build time as a page of the handbook: cream
 * paper, an ink rule under the running head, the page's address in ink
 * blue, a light serif title, and up to three numbers on a ruled strip.
 * Used by app/og.png/route.tsx and the og.png routes under app/projects/.
 *
 * Colours are the light values of the tokens in app/globals.css. An image
 * cannot read CSS variables, so they are repeated here: keep them in step.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const PAPER = "#f7f3ea"; // --bg
const INK = "#1c1b18"; // --text
const INK_2 = "#4b483f"; // --text-2
const INK_3 = "#686355"; // --text-3
const LINE = "#dcd4c1"; // --line
const ACCENT = "#1f44c8"; // --accent

/*
 * The site's three faces, fetched from Google Fonts while the site is
 * built (the same place next/font gets them). If a face cannot be fetched
 * the image is still drawn, in the renderer's built-in sans.
 */
type Weight = 300 | 400 | 500;
interface Face {
  name: string;
  query: string;
  weight: Weight;
}
const FACES: Face[] = [
  { name: "Newsreader", query: "Newsreader:opsz,wght@72,300", weight: 300 },
  { name: "Newsreader", query: "Newsreader:opsz,wght@24,500", weight: 500 },
  { name: "Hanken Grotesk", query: "Hanken+Grotesk:wght@500", weight: 500 },
  { name: "IBM Plex Mono", query: "IBM+Plex+Mono:wght@400", weight: 400 },
];

async function loadFace(face: Face) {
  try {
    const signal = AbortSignal.timeout(10_000);
    // A plain user agent is served TrueType, which is what the renderer reads.
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${face.query}`, {
      headers: { "User-Agent": "og-image" },
      cache: "force-cache",
      signal,
    }).then((r) => (r.ok ? r.text() : ""));
    const url = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { cache: "force-cache", signal });
    if (!res.ok) return null;
    return { name: face.name, data: await res.arrayBuffer(), weight: face.weight, style: "normal" as const };
  } catch {
    return null;
  }
}

let faces: Promise<NonNullable<Awaited<ReturnType<typeof loadFace>>>[]> | undefined;
const loadFaces = () => (faces ??= Promise.all(FACES.map(loadFace)).then((all) => all.filter((f) => f !== null)));

const SERIF = "Newsreader";
const SANS = "Hanken Grotesk";
const MONO = "IBM Plex Mono";

export interface OgCell {
  value: string;
  label: string;
}

interface OgOptions {
  /** Small line at the right of the running head, e.g. "Projects". */
  section?: string;
  title: string;
  /** Path shown bottom right, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** The page's address ("1.2"). Read from `path` when left out; pass null to print none. */
  no?: string | null;
  /** Up to three numbers on a ruled strip. */
  cells?: OgCell[];
}

export async function ogImage({ section, title, path = "/", no, cells = [] }: OgOptions) {
  const [avatar, fonts] = await Promise.all([
    readFile(join(process.cwd(), "public/img/rishit-avatar.jpg")),
    loadFaces(),
  ]);
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const address = no === null ? undefined : (no ?? addressOf(path));
  const shown = cells.slice(0, 3);
  const size = title.length > 84 ? 48 : title.length > 56 ? 54 : 64;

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
          padding: "50px 64px 44px",
          fontFamily: SANS,
          fontWeight: 500,
        }}
      >
        {/* Running head */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: 22,
            borderBottom: `2px solid ${INK}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={54} height={54} alt="" style={{ borderRadius: 4 }} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
              <div style={{ fontFamily: SERIF, fontSize: 28, lineHeight: 1.15 }}>{site.name}</div>
              <div style={{ fontSize: 19, color: INK_3, marginTop: 2 }}>{site.focus}</div>
            </div>
          </div>
          {section && <div style={{ fontSize: 20, color: INK_3 }}>{section}</div>}
        </div>

        {/* The address, then the title */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {address && (
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 300,
                fontSize: shown.length ? 64 : 104,
                lineHeight: 0.9,
                letterSpacing: "-0.03em",
                color: ACCENT,
                marginBottom: shown.length ? 12 : 20,
              }}
            >
              {address}
            </div>
          )}
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 300,
              fontSize: size,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              maxWidth: 1040,
            }}
          >
            {title}
          </div>
        </div>

        {/* Spec strip */}
        {shown.length > 0 && (
          <div style={{ display: "flex", borderTop: `1px solid ${INK}`, borderBottom: `1px solid ${LINE}` }}>
            {shown.map((c, i) => (
              <div
                key={c.value + c.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: i ? "12px 20px 14px 20px" : "12px 20px 14px 0",
                  borderLeft: i ? `1px solid ${LINE}` : "none",
                }}
              >
                <div style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 38, lineHeight: 1.15, letterSpacing: "-0.015em" }}>
                  {c.value}
                </div>
                <div style={{ fontSize: 17, lineHeight: 1.3, color: INK_2, marginTop: 3 }}>{c.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Colophon */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            borderTop: shown.length ? "none" : `1px solid ${LINE}`,
            paddingTop: 16,
            fontSize: 18,
            color: INK_3,
          }}
        >
          <div>{site.school}</div>
          <div style={{ fontFamily: MONO, fontWeight: 400, fontSize: 16.5, letterSpacing: "-0.02em" }}>
            {`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: fonts.length ? fonts : undefined },
  );
}
