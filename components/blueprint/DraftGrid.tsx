import { AtmosphereLayer } from "@/components/kit/Atmosphere";
import "./blueprint.css";

/**
 * The site's atmosphere: a faint drafting grid (a fine line every 16px, a
 * heavier one every fifth) with a breath of the accent behind it, fading
 * out down the page. It is the kit's Atmosphere with the grid redrawn in
 * blueprint.css. <Page> puts one behind every page header.
 *
 * `hero` is the taller field for Home; `page` is the quiet one elsewhere.
 */
export function DraftGrid({ size = "page" }: { size?: "hero" | "page" }) {
  return (
    <AtmosphereLayer
      className="bp-draft"
      hue="accent"
      texture="grid"
      strength={size === "hero" ? 0.5 : 0.35}
      height={size === "hero" ? "620px" : "300px"}
    />
  );
}
