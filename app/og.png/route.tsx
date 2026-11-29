import { site } from "@/content/site";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /og.png: the default share image for every page that doesn't have its own. */
export function GET() {
  // Home's atmosphere: ink on paper, the lamp with no hue.
  return ogImage({ title: site.positioning, light: "ink" });
}
