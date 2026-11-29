import { flagshipProjects } from "@/content/projects";
import { site } from "@/content/site";
import { lookOfProject } from "@/lib/kit/looks";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /og.png: the default share image for every page that doesn't have its own. Lit like Home, by the two flagships' hues. */
export function GET() {
  const [hue, hue2] = flagshipProjects.map((p) => lookOfProject(p.slug).hue);
  return ogImage({ title: site.positioning, hue, hue2 });
}
