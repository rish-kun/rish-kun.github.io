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
    cells: [
      { value: String(projects.length), label: "projects, each with its own page" },
      { value: String(open), label: "with public source" },
      { value: "2", label: "to start with: claude-tracker and semantic-cache" },
    ],
  });
}
