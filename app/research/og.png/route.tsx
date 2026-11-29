import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /research/og.png: the index, under the hues of its two entries. */
export function GET() {
  return ogImage({
    section: "Research",
    title: "Evaluation studies and design notes on the systems I build.",
    path: "/research/",
    light: "accent",
    glyph: { icon: "research" },
  });
}
