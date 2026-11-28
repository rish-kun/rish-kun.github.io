import type { Hue } from "@/content/wiki";
import { Icon, type IconName } from "./Icon";

interface Props {
  icon?: IconName;
  hue?: Hue;
  /** A photo instead of a glyph (Home, About). */
  photo?: { src: string; alt: string };
  /** sm: tree rows and inline links. md: cards and tables. lg: the tile under a page cover. */
  size?: "sm" | "md" | "lg";
}

const GLYPH = { sm: 12, md: 13, lg: 36 } as const;
const PHOTO = { sm: 18, md: 20, lg: 76 } as const;

/** A page's icon on its tinted tile. Pages without a hue get a plain glyph. */
export function PageIcon({ icon = "file", hue, photo, size = "md" }: Props) {
  if (photo) {
    return (
      <span className={`ic ic-${size} ic-photo`}>
        <img src={photo.src} alt={photo.alt} width={PHOTO[size]} height={PHOTO[size]} />
      </span>
    );
  }
  if (!hue && size !== "lg") return <Icon name={icon} className="ic-plain" />;
  return (
    <span className={`ic ic-${size} h-${hue ?? "grey"}`}>
      <Icon name={icon} size={GLYPH[size]} />
    </span>
  );
}
