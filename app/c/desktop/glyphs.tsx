export type GlyphName = "terminal" | "folder" | "note" | "music" | "clock" | "doc" | "github" | "mail" | "file";

const paths: Record<GlyphName, React.ReactNode> = {
  terminal: (
    <>
      <path d="M5 8l5 4-5 4" />
      <path d="M12.5 16.5H19" />
    </>
  ),
  folder: <path d="M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v7a2 2 0 01-2 2h-13a2 2 0 01-2-2z" />,
  note: (
    <>
      <path d="M6 4.5h12a1.5 1.5 0 011.5 1.5v9l-5 5H6A1.5 1.5 0 014.5 18.5V6A1.5 1.5 0 016 4.5z" />
      <path d="M8 9h8M8 12.5h5" />
    </>
  ),
  music: (
    <>
      <path d="M9.5 17.5V6.5l9-2v11" />
      <circle cx="7" cy="17.5" r="2.5" />
      <circle cx="16" cy="15.5" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3.5h7l4 4V19a1.5 1.5 0 01-1.5 1.5h-9.5A1.5 1.5 0 015.5 19V5A1.5 1.5 0 017 3.5z" />
      <path d="M14 3.5v4h4M8.5 12h7M8.5 15.5h7" />
    </>
  ),
  github: (
    <path
      fill="currentColor"
      stroke="none"
      d="M12 3a9 9 0 00-2.85 17.54c.45.08.62-.2.62-.43v-1.6c-2.5.54-3.03-1.07-3.03-1.07-.41-1.04-1-1.32-1-1.32-.82-.56.06-.55.06-.55.9.07 1.38.93 1.38.93.8 1.38 2.1.98 2.62.75.08-.58.31-.98.57-1.2-2-.23-4.1-1-4.1-4.45 0-.98.35-1.79.93-2.42-.1-.23-.4-1.15.08-2.39 0 0 .76-.24 2.48.92a8.6 8.6 0 014.5 0c1.72-1.16 2.48-.92 2.48-.92.49 1.24.18 2.16.09 2.39.58.63.92 1.44.92 2.42 0 3.46-2.1 4.22-4.11 4.44.32.28.61.83.61 1.67v2.47c0 .24.16.52.62.43A9 9 0 0012 3z"
    />
  ),
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="12.5" rx="2" />
      <path d="M4 7.5l8 6 8-6" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h7l4 4V19a1.5 1.5 0 01-1.5 1.5h-9.5A1.5 1.5 0 015.5 19V5A1.5 1.5 0 017 3.5z" />
      <path d="M14 3.5v4h4" />
    </>
  ),
};

export function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths[name]}
    </svg>
  );
}
