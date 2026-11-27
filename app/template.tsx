// Re-mounts on every navigation, so the CSS fade in globals.css replays.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
