import type { ReactNode } from "react";
import "./kit.css";

/**
 * The kit's icon set, ported from design/kb-wiki: a 16px grid, round caps
 * and joins, stroke in currentColor. Stroke width comes from CSS
 * (--kit-icon-stroke, 1.4 by default) so a design can make the set lighter
 * or heavier in one place. `p-*` are the project glyphs (see lib/kit/looks.ts).
 *
 * To add one, add a key with its paths; it becomes a valid KitIconName.
 */
const ICONS = {
  /* ---- pages ---- */
  home: <path d="M2.5 7.2 8 2.8l5.5 4.4V13a.5.5 0 0 1-.5.5H9.8V9.6H6.2v3.9H3a.5.5 0 0 1-.5-.5z" />,
  now: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3.2l2 1.3" />
    </>
  ),
  projects: (
    <>
      <rect x="2.5" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="2.5" y="8.9" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="8.9" width="4.6" height="4.6" rx="1" />
    </>
  ),
  research: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  about: (
    <>
      <circle cx="8" cy="5.6" r="2.6" />
      <path d="M3 13.2c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5" />
    </>
  ),
  resume: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3M5.8 8h4.4M5.8 10.5h4.4M5.8 5.5h1.6" />
    </>
  ),
  mail: (
    <>
      <rect x="2.5" y="3.5" width="11" height="9" rx="1.5" />
      <path d="m3 5 5 3.8L13 5" />
    </>
  ),
  github: (
    <path d="M6 13.6v-1.9c0-.55.15-.95.45-1.25-1.85-.2-3.35-1-3.35-3.3 0-.7.25-1.3.7-1.8-.1-.4-.2-1.1.1-1.95 0 0 .6-.2 1.95.7a6.4 6.4 0 0 1 3.3 0c1.35-.9 1.95-.7 1.95-.7.3.85.2 1.55.1 1.95.45.5.7 1.1.7 1.8 0 2.3-1.5 3.1-3.35 3.3.3.3.45.75.45 1.35v1.8M6 12.2c-1.9.6-2.25-.75-3.1-1.05" />
  ),
  linkedin: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2" />
      <path d="M5.4 7.2V11M5.4 5.1v.01M7.9 11V7.2M7.9 8.9c0-1 .7-1.75 1.6-1.75s1.45.65 1.45 1.65V11" />
    </>
  ),

  /* ---- interface ---- */
  file: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3" />
    </>
  ),
  note: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3M5.8 8.5h4.4M5.8 10.8h3" />
    </>
  ),
  flask: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  db: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.5h11M6.5 6.5V13" />
    </>
  ),
  table: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.3h11M2.5 9.6h11M6.5 3v10" />
    </>
  ),
  board: (
    <>
      <rect x="2.5" y="2.5" width="3" height="11" rx="1" />
      <rect x="6.5" y="2.5" width="3" height="7.5" rx="1" />
      <rect x="10.5" y="2.5" width="3" height="9.5" rx="1" />
    </>
  ),
  hash: <path d="M6.2 2.8 5 13.2M11 2.8 9.8 13.2M3 6h10.4M2.6 10H13" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.2" />
      <path d="m10.2 10.2 3.2 3.2" />
    </>
  ),
  menu: <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  chev: <path d="m6 3.8 4.2 4.2L6 12.2" />,
  arrow: <path d="M3 8h9.5M9 4.3 12.7 8 9 11.7" />,
  back: <path d="M13 8H3.5M7 4.3 3.3 8 7 11.7" />,
  ext: <path d="M5.5 10.5 10.8 5.2M6.3 5h4.7v4.7" />,
  download: <path d="M8 2.8v7.4M5 7.4l3 3 3-3M3 13.2h10" />,
  link: (
    <path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.7.7M9.2 6.8a2.6 2.6 0 0 0-3.7 0l-2 2a2.6 2.6 0 0 0 3.7 3.7l.7-.7" />
  ),
  copy: (
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
      <path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </>
  ),
  check: <path d="m3.4 8.4 3 3 6.2-6.8" />,
  lock: (
    <>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5.3a2.5 2.5 0 0 1 5 0V7" />
    </>
  ),
  sun: (
    <>
      <circle cx="8" cy="8" r="2.6" />
      <path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" />
    </>
  ),
  moon: <path d="M13 9.3A5.3 5.3 0 0 1 6.7 3 5.3 5.3 0 1 0 13 9.3z" />,
  sys: (
    <>
      <rect x="2.5" y="3" width="11" height="7.5" rx="1.2" />
      <path d="M6 13.2h4M8 10.5v2.7" />
    </>
  ),
  tag: (
    <>
      <path d="M2.8 8.6V3.4a.6.6 0 0 1 .6-.6h5.2l4.5 4.5a.8.8 0 0 1 0 1.1l-4.3 4.3a.8.8 0 0 1-1.1 0z" />
      <path d="M5.6 5.6h.01" />
    </>
  ),
  cal: (
    <>
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.8h11M5.5 2.2v2.4M10.5 2.2v2.4" />
    </>
  ),
  stack: (
    <>
      <path d="m8 2.5 5.5 2.8L8 8.1 2.5 5.3z" />
      <path d="m2.5 8 5.5 2.8L13.5 8M2.5 10.7l5.5 2.8 5.5-2.8" />
    </>
  ),
  cap: (
    <>
      <path d="M1.8 6.2 8 3.2l6.2 3L8 9.2z" />
      <path d="M4.4 7.6v3c1 .9 2.2 1.4 3.6 1.4s2.6-.5 3.6-1.4v-3" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2.5" y="5" width="11" height="8" rx="1.5" />
      <path d="M6 5V3.8a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8V5M2.5 8.7h11" />
    </>
  ),
  place: (
    <>
      <path d="M8 13.8s4.2-3.7 4.2-7a4.2 4.2 0 0 0-8.4 0c0 3.3 4.2 7 4.2 7z" />
      <circle cx="8" cy="6.7" r="1.5" />
    </>
  ),
  compass: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="m10.3 5.7-1.4 3.2-3.2 1.4 1.4-3.2z" />
    </>
  ),
  term: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="m5 6.5 2 1.5-2 1.5M8.6 9.7H11" />
    </>
  ),
  code: <path d="M5.5 4.5 2.5 8l3 3.5M10.5 4.5l3 3.5-3 3.5M9 3.2 7 12.8" />,
  info: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 7.4v3.4M8 5.2h.01" />
    </>
  ),
  status: <circle cx="8" cy="8" r="5.5" strokeDasharray="2.5 2.3" />,
  pin: <path d="m8 2.6 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 10.8l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" />,

  /* ---- project glyphs ---- */
  "p-bars": <path d="M3 12.5V9M6.3 12.5V5.5M9.7 12.5V7.5M13 12.5V3.5" />,
  "p-rows": (
    <>
      <rect x="2.5" y="3" width="11" height="2.7" rx=".8" />
      <rect x="2.5" y="6.65" width="11" height="2.7" rx=".8" />
      <rect x="2.5" y="10.3" width="11" height="2.7" rx=".8" />
      <path d="M6.2 3v2.7M9.8 3v2.7M6.2 6.65v2.7" />
    </>
  ),
  "p-ticket": (
    <>
      <path d="M2.5 5.2a.7.7 0 0 1 .7-.7h9.6a.7.7 0 0 1 .7.7v1.5a1.3 1.3 0 0 0 0 2.6v1.5a.7.7 0 0 1-.7.7H3.2a.7.7 0 0 1-.7-.7V9.3a1.3 1.3 0 0 0 0-2.6z" />
      <path d="M9.8 5v.8M9.8 7.6v.8M9.8 10.2v.8" />
    </>
  ),
  "p-building": (
    <path d="M3.5 13.5V3.2a.7.7 0 0 1 .7-.7h7.6a.7.7 0 0 1 .7.7v10.3M2.5 13.5h11M6 5.5h1M9 5.5h1M6 8h1M9 8h1M7 13.5v-2.6h2v2.6" />
  ),
  "p-loop": (
    <>
      <path d="M12.6 6.2A5 5 0 0 0 3.4 6M3.4 9.8a5 5 0 0 0 9.2.2" />
      <path d="M12.9 3.4v2.9H10M3.1 12.6V9.7H6" />
    </>
  ),
  "p-wave": <path d="M2.8 8v.01M5 6v4M7.2 3.8v8.4M9.4 5.6v4.8M11.6 7v2M13.6 8v.01" />,
  "p-check": (
    <>
      <path d="M3 4.5h6M3 8h4.5M3 11.5h5" />
      <path d="m10.2 8.3 1.5 1.5 2.5-3" />
    </>
  ),
  "p-lane": (
    <>
      <path d="M2.5 4.5h11M2.5 8h4.6M10.2 8h3.3M2.5 11.5h11" />
      <path d="m7.4 6.6 1.6 1.4-1.6 1.4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type KitIconName = keyof typeof ICONS;
export const KIT_ICON_NAMES = Object.keys(ICONS) as KitIconName[];

interface IconProps {
  name: KitIconName;
  /** Pixel size. The grid is 16. */
  size?: number;
  className?: string;
  /** Give a standalone icon a name. Icons beside visible text stay hidden from screen readers. */
  label?: string;
}

export function Icon({ name, size = 16, className = "", label }: IconProps) {
  return (
    <svg
      className={`kit-i ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {ICONS[name]}
    </svg>
  );
}
