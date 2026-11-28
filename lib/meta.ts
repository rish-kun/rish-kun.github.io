import type { Metadata } from "next";
import { site } from "@/content/site";

/** The default share image (1200 × 630). Per-page images live beside it in public/og/. */
export const OG_DEFAULT = "/og/default.png";

type PageMeta = {
  /** Page title without the site name. Omit on Home. */
  title?: string;
  description: string;
  /** Route with trailing slash, e.g. "/projects/". */
  path: string;
  /** Share image under public/, 1200 × 630. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
};

/**
 * Complete metadata for one page. Next replaces `openGraph` and `twitter`
 * wholesale when a page sets them, so this always fills in every field.
 */
export function pageMeta({ title, description, path, image = OG_DEFAULT, imageAlt, type = "website" }: PageMeta): Metadata {
  const shareTitle = title ? `${title} — ${site.name}` : site.title;
  const images = [{ url: image, width: 1200, height: 630, alt: imageAlt ?? shareTitle }];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      type,
      siteName: site.name,
      locale: "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
