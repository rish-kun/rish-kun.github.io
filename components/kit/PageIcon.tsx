import { hueClass, type Hue } from "@/lib/kit/looks";
import { Icon, type KitIconName } from "./Icon";
import "./kit.css";

const GLYPH = { sm: 12, md: 14, lg: 18, xl: 32 } as const;

interface Props {
  icon?: KitIconName;
  /** Tile colour. Leave it out for a neutral tile; pass `plain` for no tile at all. */
  hue?: Hue;
  /** sm 18px (nav rows, inline links), md 22px (cards, tables), lg 32px (section heads), xl 64px (page titles). */
  size?: keyof typeof GLYPH;
  /** Glyph only, no tile, in the current text colour. */
  plain?: boolean;
  className?: string;
}

/**
 * A page's icon on its tinted tile: the chip beside a project's name, a
 * sidebar row, a page title. Always decorative; the text next to it names
 * the page.
 */
export function PageIcon({ icon = "file", hue, size = "md", plain, className = "" }: Props) {
  if (plain) return <Icon name={icon} size={GLYPH[size]} className={`kit-ic-plain ${className}`.trim()} />;
  return (
    <span className={`kit-ic kit-ic-${size} ${hue ? hueClass(hue) : "kit-ic-neutral"} ${className}`.trim()} aria-hidden="true">
      <Icon name={icon} size={GLYPH[size]} />
    </span>
  );
}
