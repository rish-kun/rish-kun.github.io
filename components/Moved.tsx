// The site is a single document now. Old routes (/projects, /about) forward
// to the matching section without JavaScript and leave a plain link behind.
export default function Moved({ to, label }: { to: string; label: string }) {
  return (
    <main className="page" style={{ padding: "4rem var(--page-pad)" }}>
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <p>
        This page moved. Continue to <a href={to}>{label}</a>.
      </p>
    </main>
  );
}
