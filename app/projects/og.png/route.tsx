import { flagshipProjects, projects } from "@/content/projects";
import { lookOfProject, pageIcon } from "@/lib/kit/looks";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /projects/og.png: the index's own light, and every project's glyph in its hue. */
export function GET() {
  const [hue, hue2] = flagshipProjects.map((p) => lookOfProject(p.slug).hue);
  return ogImage({
    section: "Projects",
    icon: pageIcon.projects,
    title: "What I’m building now, and the systems I’ve shipped.",
    path: "/projects/",
    hue,
    hue2,
    tiles: projects.map((p) => lookOfProject(p.slug)),
  });
}
