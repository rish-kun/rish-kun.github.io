import { projects } from "@/content/projects";
import { isBuildingNow } from "@/content/wiki";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /projects/og.png */
export function GET() {
  const open = projects.filter((p) => p.visibility === "public").length;
  const building = projects.filter(isBuildingNow).length;
  return ogImage({
    section: "Projects",
    title: "What I’m building now, and the systems I’ve shipped.",
    path: "/projects/",
    icon: "db",
    cells: [
      { value: String(projects.length), label: "projects, each with its own page" },
      { value: String(open), label: "with public source" },
      ...(building ? [{ value: String(building), label: "I’m building now" }] : []),
    ],
  });
}
