import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import type { Hue } from "@/content/wiki";
import { Icon, type IconName } from "@/components/ui/Icon";

/**
 * Share images, drawn at build time as a small copy of a page: the desk,
 * the white sheet, a cover band in the page's hue, the page icon
 * overlapping it, a serif title, and up to three numbers. Used by
 * app/og.png and the og.png routes under app/projects.
 */
export const OG_SIZE = { width: 1200, height: 630 };

/* The light theme. Keep in step with the tokens in app/globals.css. */
const T = {
  canvas: "#f2f1ee",
  sheet: "#ffffff",
  line: "#e9e7e2",
  line2: "#d5d2cb",
  ink: "#1d1c1a",
  ink2: "#55534d",
  ink3: "#6b6861",
};

/** wash, tint, chip fill, chip text: the light values of each hue in app/globals.css. */
const HUES: Record<Hue, { c0: string; c1: string; cb: string; ct: string }> = {
  grey: { c0: "#f1f0ec", c1: "#e2e0da", cb: "#ecebe7", ct: "#55534d" },
  clay: { c0: "#f8eee5", c1: "#efd9c8", cb: "#f5e6da", ct: "#8a4520" },
  amber: { c0: "#f9f2dc", c1: "#f0e2b4", cb: "#f6ebc8", ct: "#74540a" },
  green: { c0: "#e9f4ec", c1: "#cfe7d6", cb: "#dcefe1", ct: "#1d6a43" },
  teal: { c0: "#e6f3f2", c1: "#c9e6e4", cb: "#d6eeed", ct: "#11636a" },
  blue: { c0: "#e9f0fa", c1: "#d0e0f5", cb: "#dde8f8", ct: "#24568f" },
  violet: { c0: "#f0edfa", c1: "#ddd6f4", cb: "#e9e4f8", ct: "#5444a6" },
  rose: { c0: "#faecf1", c1: "#f3d3de", cb: "#f8e0e8", ct: "#9a3257" },
};

const SERIF = "Newsreader";
const SANS = "Hanken Grotesk";

interface OgFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 600;
  style: "normal";
}

/**
 * The site's faces as TrueType, fetched from Google Fonts while the site
 * builds (next/font fetches the same families, but as WOFF2, which the
 * image renderer can't read). The request carries nothing but the family
 * name. If it fails, the image is drawn in the renderer's built-in face.
 */
async function loadFont(family: string, axes: string, weight: OgFont["weight"]): Promise<OgFont | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:${axes}`, {
      // A plain client is served TrueType; a browser would be served WOFF2.
      headers: { "User-Agent": "curl/8" },
      signal: AbortSignal.timeout(8000),
    }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    const url = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    const data = await fetch(url, { signal: AbortSignal.timeout(8000) }).then((r) =>
      r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))),
    );
    return { name: family, data, weight, style: "normal" };
  } catch {
    return null;
  }
}

let fonts: Promise<OgFont[]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    loadFont(SERIF, "opsz,wght@72,500", 500),
    loadFont(SANS, "wght@400", 400),
    loadFont(SANS, "wght@600", 600),
  ]).then((all) => all.filter((f): f is OgFont => f !== null)));

export interface OgCell {
  value: string;
  label: string;
}

interface OgOptions {
  /** After my name in the small line above the title, e.g. "Projects". */
  section?: string;
  title: string;
  /** One line under the title, in the text face. With it the title is set larger, as a name. */
  subtitle?: string;
  /** Path shown on the cover, e.g. "/projects/semantic-cache/". */
  path?: string;
  /** Up to three numbers along the foot. */
  cells?: OgCell[];
  /** The page's icon and hue. Without an icon the tile is my photo. */
  icon?: IconName;
  hue?: Hue;
}

export async function ogImage({ section, title, subtitle, path = "/", cells = [], icon, hue = "grey" }: OgOptions) {
  const [avatar, loaded] = await Promise.all([
    readFile(join(process.cwd(), "public/img/rishit-avatar.jpg")),
    loadFonts(),
  ]);
  const photo = `data:image/jpeg;base64,${avatar.toString("base64")}`;
  const h = HUES[hue];
  const has = (name: string) => loaded.some((f) => f.name === name);
  const serif = has(SERIF) ? SERIF : undefined;
  const sans = has(SANS) ? SANS : undefined;
  const shown = cells.slice(0, 3);

  const titleSize = subtitle ? (title.length > 22 ? 64 : 76) : title.length > 70 ? 48 : title.length > 44 ? 54 : 62;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 26,
          background: T.canvas,
          color: T.ink,
          fontFamily: sans,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            overflow: "hidden",
            borderRadius: 26,
            border: `1px solid ${T.line2}`,
            background: T.sheet,
          }}
        >
          {/* The cover: the page's hue as a wash, with the dotted field of a project cover. */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "flex-start",
              height: 128,
              padding: "16px 18px",
              backgroundColor: h.c0,
              backgroundImage: `radial-gradient(circle at 11px 11px, ${h.c1} 16%, transparent 0%)`,
              backgroundSize: "22px 22px",
            }}
          >
            <div
              style={{
                display: "flex",
                padding: "3px 12px 4px",
                borderRadius: 9,
                background: "rgba(255, 255, 255, 0.88)",
                color: T.ink2,
                fontSize: 19,
              }}
            >
              {`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "0 54px 34px" }}>
            {/* The page icon overlaps the cover's lower edge, as it does on the page. */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 108,
                height: 108,
                marginTop: -52,
                marginLeft: -6,
                overflow: "hidden",
                borderRadius: 30,
                border: `6px solid ${T.sheet}`,
                background: h.cb,
                color: h.ct,
              }}
            >
              {icon ? (
                <Icon name={icon} size={52} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} width={96} height={96} alt="" />
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", marginTop: 14, fontSize: 23, color: T.ink3 }}>
              <div style={{ color: T.ink, fontWeight: 600 }}>{site.name}</div>
              <div style={{ margin: "0 11px" }}>·</div>
              <div>{section ?? site.focus}</div>
            </div>

            <div
              style={{
                display: "flex",
                marginTop: subtitle ? 2 : 8,
                maxWidth: 1010,
                fontFamily: serif,
                fontWeight: 500,
                fontSize: titleSize,
                lineHeight: 1.12,
                letterSpacing: "-0.022em",
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div style={{ display: "flex", marginTop: 10, maxWidth: 960, fontSize: 29, lineHeight: 1.3, color: T.ink2 }}>
                {subtitle}
              </div>
            )}

            <div style={{ display: "flex", flex: 1 }} />

            {shown.length > 0 ? (
              <div style={{ display: "flex", borderTop: `1px solid ${T.line}`, paddingTop: 16 }}>
                {shown.map((c, i) => (
                  <div
                    key={c.value + c.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                      paddingLeft: i ? 22 : 0,
                      paddingRight: 22,
                      borderLeft: i ? `1px solid ${T.line}` : "none",
                    }}
                  >
                    <div style={{ fontSize: 31, fontWeight: 600, letterSpacing: "-0.012em" }}>{c.value}</div>
                    <div style={{ marginTop: 2, fontSize: 18.5, lineHeight: 1.3, color: T.ink3 }}>{c.label}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  borderTop: `1px solid ${T.line}`,
                  paddingTop: 16,
                  fontSize: 21,
                  color: T.ink3,
                }}
              >
                {site.school}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, ...(loaded.length ? { fonts: loaded } : {}) },
  );
}
