import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

/** /research/og.png: the index, under the hues of its two entries. */
export function GET() {
  return ogImage({
    section: "Research",
    title: "Studies and working notes on the systems I’m building.",
    path: "/research/",
    mesh: ["teal", "violet"],
    glyph: { icon: "research" },
  });
}
