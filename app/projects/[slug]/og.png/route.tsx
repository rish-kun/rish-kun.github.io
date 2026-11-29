import { getProject, projectHref, projects } from "@/content/projects";
import { lookOfProject } from "@/lib/kit/looks";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** /projects/<slug>/og.png: the project's glyph tile and name, one line, and up to three sourced numbers, under its own hue. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return new Response("Not found", { status: 404 });
  const look = lookOfProject(p.slug);
  return ogImage({
    section: p.visibility === "private" ? "Project · private" : "Project",
    title: p.name,
    lede: p.short,
    path: projectHref(p.slug),
    cells: p.metrics,
    mesh: [look.hue, "grey"],
    glyph: look,
  });
}
