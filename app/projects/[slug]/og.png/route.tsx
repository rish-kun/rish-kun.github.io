import { getProject, projectHref, projects } from "@/content/projects";
import { getExtra } from "@/components/projects/extras";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** /projects/<slug>/og.png: the project's address, its headline, and up to three sourced numbers. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return new Response("Not found", { status: 404 });
  return ogImage({
    section: p.visibility === "private" ? "Project, private" : "Project",
    title: getExtra(p.slug)?.headline ?? `${p.name}: ${p.short}`,
    path: projectHref(p.slug),
    cells: p.metrics,
  });
}
