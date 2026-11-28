import { flagshipProjects } from "@/content/projects";
import { site } from "@/content/site";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/**
 * /og.png: the default share image for every page that doesn't have its
 * own. The positioning line on paper; in the pane, the lead number of each
 * of the two projects I point people at first.
 */
export function GET() {
  return ogImage({
    title: site.positioning,
    exhibit: "start here",
    cells: flagshipProjects
      .filter((p) => p.metrics.length)
      .map((p) => ({ value: p.metrics[0].value, label: p.metrics[0].label, source: p.name })),
  });
}
