import type { CSSProperties, ElementType, ReactNode } from "react";
import { hueClass, type Hue } from "@/lib/kit/looks";
import "./kit.css";

export interface AtmosphereLayerProps {
  /** Glow colour: one of the kit hues, or "accent" for the site's --accent. Default "accent". */
  hue?: Hue | "accent";
  /** Any CSS colour; overrides `hue`. */
  color?: string;
  /** A second hue for the smaller light on the right. Defaults to the first, so one page reads as one colour. */
  hue2?: Hue;
  /** The texture under the light: a faint grid, a dot grid, or none. Default "grid". */
  texture?: "grid" | "dots" | "none";
  /** A slow drift of the light (about 30 s a cycle). Stops under prefers-reduced-motion. Default false. */
  drift?: boolean;
  /** Where the light is centred, as a CSS position. Default "28% 0%". */
  origin?: string;
  /** Peak glow strength, 0–1, scaled from the theme's AA-safe default. Default 1. */
  strength?: number;
  /** Height of the field. Default 360px (--kit-atmo-h). */
  height?: string;
  className?: string;
}

function vars({ color, hue2, origin, strength, height }: AtmosphereLayerProps): CSSProperties {
  const v: Record<string, string> = {};
  if (color) v["--kit-atmo-color"] = color;
  if (hue2) v["--kit-atmo-color-2"] = `var(--kit-${hue2}-glow)`;
  if (origin) v["--kit-atmo-origin"] = origin;
  if (strength !== undefined) v["--kit-atmo-k"] = String(Math.min(1, Math.max(0, strength)));
  if (height) v["--kit-atmo-h"] = height;
  return v as CSSProperties;
}

/**
 * Just the backdrop: an absolutely positioned layer for a container that is
 * already `position: relative`. Pure CSS (two radial lights and a fine
 * grain over a grid or dot texture, faded out with a mask), no canvas, no
 * script, so it costs no layout and nothing on the main thread. Always
 * aria-hidden.
 */
export function AtmosphereLayer(props: AtmosphereLayerProps) {
  const { hue = "accent", color, texture = "grid", drift = false, className = "" } = props;
  const hueCls = color || hue === "accent" ? "kit-atmo-accent" : hueClass(hue);
  return (
    <div
      className={`kit-atmo ${hueCls} ${className}`.trim()}
      data-texture={texture}
      data-drift={drift || undefined}
      style={vars(props)}
      aria-hidden="true"
    />
  );
}

/**
 * A header (or any block) with the backdrop behind it. Content sits above
 * the light at full contrast; the light never moves layout.
 *
 *   <Atmosphere as="header" hue="teal" texture="dots" drift>
 *     <h1>semantic-cache</h1>
 *   </Atmosphere>
 */
export function Atmosphere({
  as: Tag = "div",
  children,
  className = "",
  ...layer
}: AtmosphereLayerProps & { as?: ElementType; children: ReactNode }) {
  return (
    <Tag className={`kit-atmo-host ${className}`.trim()}>
      <AtmosphereLayer {...layer} />
      {children}
    </Tag>
  );
}
