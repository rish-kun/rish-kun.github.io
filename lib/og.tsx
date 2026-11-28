import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

/**
 * Open Graph images, drawn at build time in the site's own look: what I
 * say on white paper, what backs it in an ink pane on the right, one
 * highlighter-yellow tick. Used by app/og.png, app/projects/og.png and
 * app/projects/[slug]/og.png.
 *
 * The colours are the light-theme tokens from app/globals.css, copied
 * here because an image has no stylesheet.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const PAPER = "#ffffff";
const INK = "#101215";
const INK_2 = "#4a4f57";
const INK_3 = "#656b74";
const LINE = "#e6e8eb";
const LINE_STRONG = "#cdd1d6";
const HL = "#ffd83d";
const PANE = "#0f1113";
const PANE_2 = "#16191c";
const PANE_LINE = "#272b30";
const PANE_TEXT = "#eaecef";
const PANE_TEXT_2 = "#a7adb6";
const PANE_TEXT_3 = "#878e98";

const SANS = "Host Grotesk";
const MONO = "JetBrains Mono";

type Font = { name: string; data: ArrayBuffer; weight: 400 | 600; style: "normal" };

/**
 * The site's two typefaces as TrueType, which is what the image renderer
 * reads (next/font only keeps WOFF2). They come from Google Fonts, the
 * same host next/font uses at build time, and are fetched once per build.
 * The request names the families and nothing else. If it fails the images
 * are still drawn, in the renderer's default face.
 */
let fonts: Promise<Font[]> | undefined;

function loadFonts(): Promise<Font[]> {
  fonts ??= (async () => {
    try {
      const families = [SANS, MONO].map((f) => `family=${f.replace(/ /g, "+")}:wght@400;600`).join("&");
      // An old browser string makes Google Fonts answer with one whole TrueType file per weight.
      const css = await (
        await fetch(`https://fonts.googleapis.com/css2?${families}`, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
          },
          signal: AbortSignal.timeout(8000),
        })
      ).text();
      const faces = [...css.matchAll(/font-family: '([^']+)';[^}]*?font-weight: (\d+);[^}]*?url\(([^)]+\.ttf)\)/g)];
      if (!faces.length) throw new Error("no TrueType faces in the response");
      return await Promise.all(
        faces.map(async ([, name, weight, url]) => ({
          name,
          weight: Number(weight) as 400 | 600,
          style: "normal" as const,
          data: await (await fetch(url, { signal: AbortSignal.timeout(8000) })).arrayBuffer(),
        })),
      );
    } catch (err) {
      console.warn(`[og] Could not load ${SANS} and ${MONO}; share images use the default face.`, err);
      return [];
    }
  })();
  return fonts;
}

export interface OgCell {
  value: string;
  label: string;
  /** Where the number comes from, printed under it as on the site. */
  source?: string;
}

export interface OgField {
  name: string;
  value: string;
}

interface OgOptions {
  /** Small line above the title, e.g. "Projects". */
  section?: string;
  title: string;
  /** This page's address, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** Mono title of the exhibit in the pane: a command, a file, a name. */
  exhibit?: string;
  /** Quiet text on the right of the exhibit's header. */
  note?: string;
  /** Up to three sourced numbers. */
  cells?: OgCell[];
  /** Shown instead when there are no numbers: plain facts, never invented ones. */
  fields?: OgField[];
}

export async function ogImage({ section, title, path = "/", exhibit, note, cells = [], fields = [] }: OgOptions) {
  const [avatar, loaded] = await Promise.all([
    readFile(join(process.cwd(), "public/img/rishit-avatar.jpg")),
    loadFonts(),
  ]);
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const size = title.length > 84 ? 42 : title.length > 60 ? 48 : title.length > 40 ? 54 : 62;
  const shown = cells.slice(0, 3);
  // Three receipts with their sources only fit at a smaller size.
  const dense = shown.length === 3 && shown.some((c) => c.source);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, fontFamily: SANS }}>
        {/* Paper: who, what, and this page's address. */}
        <div
          style={{
            width: 744,
            display: "flex",
            flexDirection: "column",
            padding: "52px 52px 40px 60px",
            color: INK,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={52} height={52} alt="" style={{ borderRadius: 13 }} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
              <div style={{ fontSize: 25, fontWeight: 600, letterSpacing: "-0.012em" }}>{site.name}</div>
              <div style={{ fontSize: 19, color: INK_2, marginTop: 1 }}>{site.focus}</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
            {section && (
              <div style={{ display: "flex", alignItems: "center", fontSize: 21, color: INK_3, marginBottom: 18 }}>
                <div style={{ width: 5, height: 22, background: HL, marginRight: 14, borderRadius: 1 }} />
                {section}
              </div>
            )}
            <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.13, letterSpacing: "-0.03em" }}>{title}</div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderTop: `1px solid ${LINE}`,
              paddingTop: 18,
              fontFamily: MONO,
              fontSize: 18,
              color: INK_3,
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "4px 8px",
                border: `1px solid ${LINE_STRONG}`,
                borderRadius: 5,
                fontSize: 14,
                fontWeight: 600,
                color: INK_2,
                marginRight: 12,
              }}
            >
              GET
            </div>
            <div style={{ display: "flex", color: INK }}>{path}</div>
            <div style={{ display: "flex", marginLeft: "auto" }}>{site.url.replace("https://", "")}</div>
          </div>
        </div>

        {/* Pane: one exhibit. */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            background: PANE,
            padding: "40px 36px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              border: `1px solid ${PANE_LINE}`,
              borderRadius: 12,
              background: PANE_2,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "14px 20px",
                borderBottom: `1px solid ${PANE_LINE}`,
                fontFamily: MONO,
                fontSize: 17,
                color: PANE_TEXT_3,
              }}
            >
              <div style={{ display: "flex", flex: 1, color: PANE_TEXT, fontWeight: 600 }}>{exhibit ?? site.name}</div>
              {note && <div style={{ display: "flex", flexShrink: 0, marginLeft: 16 }}>{note}</div>}
            </div>

            {shown.map((c, i) => (
              <div
                key={c.value + c.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: dense ? "13px 20px 14px" : "18px 20px 19px",
                  borderTop: i ? `1px solid ${PANE_LINE}` : "none",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontFamily: MONO,
                    fontSize: dense ? 28 : 34,
                    fontWeight: 600,
                    letterSpacing: "-0.035em",
                    color: PANE_TEXT,
                  }}
                >
                  {c.value}
                </div>
                <div style={{ fontSize: dense ? 17 : 19, lineHeight: 1.3, color: PANE_TEXT_2, marginTop: 4 }}>
                  {c.label}
                </div>
                {c.source && (
                  <div style={{ fontFamily: MONO, fontSize: 13, lineHeight: 1.35, color: PANE_TEXT_3, marginTop: 6 }}>
                    {c.source}
                  </div>
                )}
              </div>
            ))}

            {!shown.length &&
              fields.map((f, i) => (
                <div
                  key={f.name}
                  style={{
                    display: "flex",
                    padding: "14px 20px",
                    borderTop: i ? `1px solid ${PANE_LINE}` : "none",
                    fontSize: 19,
                    lineHeight: 1.3,
                  }}
                >
                  <div style={{ display: "flex", width: 104, fontFamily: MONO, fontSize: 16, color: PANE_TEXT_3 }}>
                    {f.name}
                  </div>
                  <div style={{ display: "flex", flex: 1, color: PANE_TEXT }}>{f.value}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: loaded.length ? loaded : undefined },
  );
}
