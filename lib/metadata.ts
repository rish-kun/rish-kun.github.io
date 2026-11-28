import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Site metadata lives here so the root layout never needs editing for it.
 * Stage 2 (projects) owns this file for the OG / metadata pass.
 */
export const rootMetadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.name,
    description: "Backend, infrastructure, and AI agents with guardrails and evals.",
    url: site.url,
    siteName: site.name,
    type: "website",
  },
  alternates: { canonical: "/" },
};

/** Per-page metadata: `export const metadata = pageMetadata({ ... })`. */
export function pageMetadata(opts: { title: string; description: string; path: string }): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      title: `${opts.title} — ${site.name}`,
      description: opts.description,
      url: opts.path,
      siteName: site.name,
      type: "website",
    },
  };
}
