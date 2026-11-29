import { getResearch, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { researchNumbers } from "@/content/research/numbers";
import { lookOfResearch } from "@/lib/kit/looks";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

/** A static export cannot have a dynamic route with no pages; see app/research/[slug]/page.tsx. */
const PLACEHOLDER = "no-entries";

export function generateStaticParams() {
  return research.length ? research.map((e) => ({ slug: e.slug })) : [{ slug: PLACEHOLDER }];
}

/**
 * /research/<slug>/og.png: the entry's icon on its hue, its type and status,
 * its title, and up to three of its sourced results (content/research/numbers.ts).
 * An entry that claims no results shows none.
 */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getResearch(slug);
  if (!entry) return new Response("Not found", { status: 404 });
  return ogImage({
    section: `${typeLabel[entry.type]} · ${statusLabel[entry.status]}`,
    title: entry.title,
    path: researchHref(entry.slug),
    cells: (researchNumbers[entry.slug] ?? []).map(({ value, label }) => ({ value, label })),
    tile: lookOfResearch(entry.slug),
  });
}
