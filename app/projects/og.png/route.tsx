import { projects } from "@/content/projects";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /projects/og.png */
export function GET() {
  const open = projects.filter((p) => p.visibility === "public").length;
  return ogImage({
    section: "Projects",
    title: "What I’m building now, and the systems I’ve shipped.",
    path: "/projects/",
    mesh: ["clay", "teal"],
    glyph: { icon: "projects" },
    cells: [
      { value: String(projects.length), label: "projects" },
      { value: String(open), label: "with public source" },
    ],
  });
}
