import { getProject, projectHref, projects } from "@/content/projects";
import { lookOfProject } from "@/content/wiki";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** /projects/<slug>/og.png: the project's icon and hue, its name, one line, and up to three sourced numbers. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return new Response("Not found", { status: 404 });
  return ogImage({
    section: p.visibility === "private" ? "Project, private source" : "Project",
    title: p.name,
    subtitle: p.short,
    path: projectHref(p.slug),
    cells: p.metrics,
    ...lookOfProject(p.slug),
  });
}
