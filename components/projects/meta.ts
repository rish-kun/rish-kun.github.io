import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { site } from "@/content/site";

/** Build time only (reads public/og). */

const OG_SIZE = { width: 1200, height: 630 };

/** `/og/<name>.png` if that card exists in public/og, otherwise the site card. */
function ogImage(name: string): string {
  return existsSync(join(process.cwd(), "public", "og", `${name}.png`)) ? `/og/${name}.png` : "/og/site.png";
}

/**
 * Per-page metadata: title, description, canonical URL and a complete Open
 * Graph block (a page-level `openGraph` replaces the root one, so it has to be
 * whole).
 */
export function pageMeta({
  title,
  description,
  path,
  og,
  imageAlt,
}: {
  title: string;
  description: string;
  /** Site-relative, with the trailing slash: "/projects/". */
  path: string;
  /** Card name in public/og, without the extension. */
  og: string;
  imageAlt: string;
}): Metadata {
  const image = { url: ogImage(og), ...OG_SIZE, alt: imageAlt };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} — ${site.name}`,
      description,
      url: path,
      type: "website",
      siteName: site.name,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description, images: [image] },
  };
}
