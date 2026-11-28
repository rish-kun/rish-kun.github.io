import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

/**
 * Open Graph images, drawn at build time in the site's own look: white
 * page, hairlines, ink type, one vermilion mark. Used by
 * app/opengraph-image.tsx and app/projects/[slug]/opengraph-image.tsx.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#16171a";
const INK_2 = "#54575e";
const INK_3 = "#686b72";
const LINE = "#e6e6e2";
const SUBTLE = "#f7f7f5";
const ACCENT = "#d2401f";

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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: INK,
          padding: "56px 64px 48px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={56} height={56} alt="" style={{ borderRadius: 14 }} />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 16 }}>
            <div style={{ fontSize: 26, letterSpacing: "-0.02em" }}>{site.name}</div>
            <div style={{ fontSize: 20, color: INK_2, marginTop: 2 }}>{site.focus}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          {section && (
            <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: INK_3, marginBottom: 18 }}>
              <div style={{ width: 4, height: 22, background: ACCENT, marginRight: 14 }} />
              {section}
            </div>
          )}
          <div style={{ fontSize: size, lineHeight: 1.14, letterSpacing: "-0.035em", maxWidth: 1020 }}>{title}</div>
        </div>

        {cells.length > 0 && (
          <div
            style={{
              display: "flex",
              border: `1px solid ${LINE}`,
              borderRadius: 12,
              background: SUBTLE,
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
          <div>{`${site.url.replace("https://", "")}${path === "/" ? "" : path}`}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
