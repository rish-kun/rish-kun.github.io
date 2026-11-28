import { site } from "@/content/site";
import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /og.png: the default share image for every page that doesn't have its own. */
export function GET() {
  return ogImage({ section: "Handbook", title: site.positioning, no: null });
}
