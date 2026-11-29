import { site } from "@/content/site";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /og.png: the default share image for every page that doesn't have its own. */
export function GET() {
  // Home's atmosphere: the hues of the three things I'm building.
  return ogImage({ title: site.positioning, mesh: ["clay", "teal", "violet"] });
}
