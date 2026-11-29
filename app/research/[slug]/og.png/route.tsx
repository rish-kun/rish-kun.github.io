import { formatEntryDate, getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { lookOfResearch } from "@/lib/kit/looks";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

/** The same placeholder as the entry page: a static export needs at least one path. */
const PLACEHOLDER = "no-entries";

export function generateStaticParams() {
  return research.length ? research.map((e) => ({ slug: e.slug })) : [{ slug: PLACEHOLDER }];
}

/**
 * /research/<slug>/og.png: the entry's glyph tile, its type, status and
 * date, and its title, under its own hue. The abstract is two or three
 * sentences, too long for an image, so it stays on the page.
 */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getResearch(slug);
  if (!e) return ogImage({ section: "Research", title: "Research", path: "/research/", glyph: { icon: "research" } });
  const look = lookOfResearch(e.slug);
  return ogImage({
    section: `${typeLabel[e.type]} · ${statusLabel[e.status]} · ${formatEntryDate(e)}`,
    title: e.title,
    path: researchHref(e.slug),
    mesh: [look.hue, "grey"],
    glyph: look,
  });
}
