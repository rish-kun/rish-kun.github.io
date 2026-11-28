import type { Metadata } from "next";
import { site } from "@/content/site";

type PageMeta = {
  /** Page title without the site name; omit on Home. */
  title?: string;
  description: string;
  /** Route with leading and trailing slash, e.g. "/projects/". */
  path: string;
  /** Open Graph image under /public, 1200 × 630. Defaults to the site card. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
};

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Per-page metadata: title, description, canonical URL, and matching Open
 * Graph and Twitter cards. A page's `openGraph` replaces the root layout's, so
 * everything a card needs is set here.
 */
export function pageMeta({ title, description, path, image = "/og/site.png", imageAlt, type = "website" }: PageMeta): Metadata {
  const cardTitle = title ? `${title} — ${site.name}` : site.title;
  const images = [{ url: image, ...OG_SIZE, alt: imageAlt ?? cardTitle }];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { title: cardTitle, description, url: path, siteName: site.name, type, images },
    twitter: { card: "summary_large_image", title: cardTitle, description, images },
  };
}
