import type { ReactNode } from "react";

/**
 * Every icon on the site: 16px grid, 1.4px stroke, drawn here in code.
 * `p-*` are the project glyphs (one per project, set in content/wiki.ts).
 * To add one, add a key with its paths and it becomes a valid IconName.
 */
const ICONS = {
  home: <path d="M2.5 7.2 8 2.8l5.5 4.4V13a.5.5 0 0 1-.5.5H9.8V9.6H6.2v3.9H3a.5.5 0 0 1-.5-.5z" />,
  now: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 5v3.2l2 1.3" />
    </>
  ),
  db: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.5" />
      <path d="M2.5 6.5h11M6.5 6.5V13" />
    </>
  ),
  flask: <path d="M6.3 2.5h3.4M7 2.5v3.6L3.4 12a1 1 0 0 0 .9 1.5h7.4a1 1 0 0 0 .9-1.5L9 6.1V2.5M5.2 9.5h5.6" />,
  note: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3M5.8 8.5h4.4M5.8 10.8h3" />
    </>
  ),
  user: (
    <>
      <circle cx="8" cy="5.6" r="2.6" />
      <path d="M3 13.2c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5" />
    </>
  ),
  file: (
    <>
      <path d="M4 2.5h5.5l3 3V13a.5.5 0 0 1-.5.5H4a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5z" />
      <path d="M9.3 2.7v3h3" />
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
  ext: <path d="M5.5 10.5 10.8 5.2M6.3 5h4.7v4.7" />,
  arrow: <path d="M3 8h9.5M9 4.3 12.7 8 9 11.7" />,
  lock: (
    <>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5.3a2.5 2.5 0 0 1 5 0V7" />
    </>
  ),
  link: (
    <path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.7.7M9.2 6.8a2.6 2.6 0 0 0-3.7 0l-2 2a2.6 2.6 0 0 0 3.7 3.7l.7-.7" />
  ),
  mail: (
    <>
      <rect x="2.5" y="3.5" width="11" height="9" rx="1.5" />
      <path d="m3 5 5 3.8L13 5" />
    </>
  ),
  gallery: (
    <>
      <rect x="2.5" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="2.5" width="4.6" height="4.6" rx="1" />
      <rect x="2.5" y="8.9" width="4.6" height="4.6" rx="1" />
      <rect x="8.9" y="8.9" width="4.6" height="4.6" rx="1" />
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
  list: <path d="M5.5 4.5h8M5.5 8h8M5.5 11.5h8M2.6 4.5h.01M2.6 8h.01M2.6 11.5h.01" />,
  timeline: <path d="M4 2.5v11M4 4.5h.01M4 8h.01M4 11.5h.01M7 4.5h6.5M7 8h4.5M7 11.5h5.5" />,
  filter: <path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" />,
  sort: <path d="M5 3v10M5 13l-2.2-2.2M5 13l2.2-2.2M11 13V3M11 3 8.8 5.2M11 3l2.2 2.2" />,
  pin: <path d="m8 2.6 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 10.8l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" />,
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
  status: <circle cx="8" cy="8" r="5.5" strokeDasharray="2.5 2.3" />,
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
  flag: <path d="M3.5 13.5V2.8M3.5 3.2h7.8L9.7 5.9l1.6 2.7H3.5" />,
  compass: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="m10.3 5.7-1.4 3.2-3.2 1.4 1.4-3.2z" />
    </>
  ),
  build: <path d="M2.8 13.2 8 8M9.4 2.6l4 4-1.7 1.7-4-4z" />,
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
  place: (
    <>
      <path d="M8 13.8s4.2-3.7 4.2-7A4.2 4.2 0 0 0 3.8 6.800c0 3.300 4.200 7 4.200 7z" />
      <circle cx="8" cy="6.700" r="1.500" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2.500" y="5" width="11" height="8" rx="1.500" />
      <path d="M6 5V3.800a.8.8 0 0 1 .8-.8h2.400a.8.8 0 0 1 .8.800V5M2.500 8.700h11" />
    </>
  ),
  download: <path d="M8 2.800v7.400M5 7.400l3 3 3-3M3 13.200h10" />,
  back: <path d="M13 8H3.500M7 4.300 3.300 8 7 11.700" />,
  quote: <path d="M3.500 11V8.200a3 3 0 0 1 3-3M9.500 11V8.200a3 3 0 0 1 3-3M3.500 11h2.300V8.700H3.500M9.500 11h2.300V8.700H9.500" />,
  "p-bars": <path d="M3 12.500V9M6.300 12.500V5.500M9.700 12.500V7.500M13 12.500V3.500" />,
  "p-rows": (
    <>
      <rect x="2.500" y="3" width="11" height="2.700" rx=".8" />
      <rect x="2.500" y="6.650" width="11" height="2.700" rx=".8" />
      <rect x="2.500" y="10.300" width="11" height="2.700" rx=".8" />
      <path d="M6.200 3v2.700M9.800 3v2.700M6.200 6.650v2.700" />
    </>
  ),
  "p-ticket": (
    <>
      <path d="M2.500 5.200a.7.7 0 0 1 .7-.7h9.600a.7.7 0 0 1 .7.700v1.500a1.300 1.300 0 0 0 0 2.600v1.500a.7.7 0 0 1-.7.700H3.200a.7.7 0 0 1-.7-.7V9.300a1.300 1.300 0 0 0 0-2.600z" />
      <path d="M9.800 5v.800M9.800 7.600v.800M9.800 10.200v.800" />
    </>
  ),
  "p-building": (
    <path d="M3.500 13.500V3.200a.7.7 0 0 1 .7-.7h7.600a.7.7 0 0 1 .7.700v10.300M2.500 13.500h11M6 5.500h1M9 5.500h1M6 8h1M9 8h1M7 13.500v-2.600h2v2.600" />
  ),
  "p-loop": (
    <>
      <path d="M12.600 6.200A5 5 0 0 0 3.400 6M3.400 9.800a5 5 0 0 0 9.200.2" />
      <path d="M12.900 3.400v2.900H10M3.100 12.600V9.700H6" />
    </>
  ),
  "p-wave": <path d="M2.800 8v.01M5 6v4M7.200 3.800v8.400M9.400 5.600v4.800M11.600 7v2M13.600 8v.01" />,
  "p-check": (
    <>
      <path d="M3 4.500h6M3 8h4.500M3 11.500h5" />
      <path d="m10.200 8.300 1.500 1.500 2.500-3" />
    </>
  ),
  "p-lane": (
    <>
      <path d="M2.500 4.500h11M2.500 8h4.600M10.200 8h3.300M2.500 11.500h11" />
      <path d="m7.400 6.600 1.600 1.400-1.600 1.400" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

interface Props {
  name: IconName;
  /** Pixel size. The grid is 16. */
  size?: number;
  className?: string;
}

export function Icon({ name, size = 16, className = "" }: Props) {
  return (
    <svg
      className={`i ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}
