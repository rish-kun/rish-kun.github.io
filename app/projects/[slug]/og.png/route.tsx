import { getProject, projectHref, projects } from "@/content/projects";
import { ogImage } from "@/lib/og";
import { allNumbers, getExtra } from "@/components/projects/extras";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/**
 * /projects/<slug>/og.png: the project's name and one line on paper, and
 * up to three of its sourced numbers in the pane. A project with no
 * numbers shows when, where and whether the source is public instead.
 */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return new Response("Not found", { status: 404 });
  const extra = getExtra(p.slug);
  const isPrivate = p.visibility === "private";
  const numbers = allNumbers(p);
  return ogImage({
    section: isPrivate ? "Project · private" : "Project",
    title: `${p.name}: ${p.short}`,
    path: projectHref(p.slug),
    exhibit: p.command ?? p.name,
    note: numbers.length ? "numbers" : undefined,
    cells: numbers,
    fields: [
      { name: "when", value: extra?.when ?? p.year },
      { name: "areas", value: p.areas.join(", ") },
      ...(extra?.context ? [{ name: extra.context.label.toLowerCase(), value: extra.context.value }] : []),
      { name: "source", value: isPrivate ? "Private" : "Public" },
    ],
  });
}
