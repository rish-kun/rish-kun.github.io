import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Site metadata lives here so the root layout never needs editing for it.
 *
 * Share images are drawn at build time by lib/og.tsx, in the site's night
 * look with a light in the page's own hue. /og.png (app/og.png/route.tsx)
 * is the default for every page; a page can pass its own with `image`
 * (see app/projects/[slug]/og.png/route.tsx). They are real .png paths
 * because a static host picks the content type from the file extension.
 * Icons are app/icon.jpg and app/apple-icon.jpg.
 */
const OG_DESCRIPTION = "Backend, infrastructure, and AI agents with guardrails and evals.";

const ogImages = (path: string, alt: string) => [{ url: path, width: 1200, height: 630, type: "image/png", alt }];
const DEFAULT_IMAGE = ogImages("/og.png", `${site.name}. ${site.positioning}`);

export const rootMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    title: site.name,
    description: OG_DESCRIPTION,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en",
    images: DEFAULT_IMAGE,
  },
  twitter: { card: "summary_large_image", title: site.name, description: OG_DESCRIPTION, images: DEFAULT_IMAGE },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

interface PageMeta {
  title: string;
  description: string;
  /** Path with a trailing slash, e.g. "/projects/". */
  path: string;
  /** "article" for a research entry; "website" otherwise. */
  type?: "website" | "article";
  /** Keeps the page out of search results (the 404 page). */
  noindex?: boolean;
  /** Path of this page's own share image. Defaults to /og.png. */
  image?: string;
}

/** Per-page metadata: `export const metadata = pageMetadata({ ... })`. */
export function pageMetadata({ title, description, path, type = "website", noindex, image }: PageMeta): Metadata {
  const full = `${title} — ${site.name}`;
  const images = image ? ogImages(image, `${title}. ${description}`) : DEFAULT_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: site.name,
      type,
      locale: "en",
      images,
    },
    twitter: { card: "summary_large_image", title: full, description, images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
