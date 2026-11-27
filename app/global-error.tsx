"use client";

// Rendered outside the root layout, so it carries its own minimal styles.
const page: React.CSSProperties = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  margin: 0,
  padding: 24,
  background: "#12161b",
  color: "#e4e8ec",
  fontFamily: "ui-sans-serif, system-ui, sans-serif",
  textAlign: "center",
};
const button: React.CSSProperties = {
  marginTop: 16,
  padding: "10px 16px",
  border: "1px solid #e4e8ec",
  borderRadius: 2,
  background: "#e4e8ec",
  color: "#12161b",
  font: "inherit",
  cursor: "pointer",
};

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkLoadError =
    error.message?.includes("Loading chunk") ||
    error.message?.includes("ChunkLoadError");

  return (
    <html lang="en">
      <body style={page}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>
            {isChunkLoadError ? "A new version of this site is available" : "This page failed to render"}
          </h1>
          <button
            type="button"
            style={button}
            onClick={() => (isChunkLoadError ? window.location.reload() : reset())}
          >
            {isChunkLoadError ? "Reload the page" : "Try again"}
          </button>
        </div>
      </body>
    </html>
  );
}
