import { projects } from "@/content/projects";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /projects/og.png: the page's headline, and one sourced number from each flagship. */
export function GET() {
  const open = projects.filter((p) => p.visibility === "public").length;
  return ogImage({
    section: "Projects",
    title: "What I’m building now, and the systems I’ve shipped.",
    path: "/projects/",
    exhibit: "projects",
    note: `${projects.length}, ${open} with public source`,
    cells: projects
      .filter((p) => p.flagship && p.metrics.length)
      .map((p) => ({ value: p.metrics[0].value, label: p.metrics[0].label, source: p.name })),
  });
}
