"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const stale =
    error.message?.includes("Loading chunk") || error.message?.includes("ChunkLoadError");

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeContent: "center",
          gap: 16,
          padding: 24,
          font: "17px/1.5 ui-sans-serif, system-ui, sans-serif",
          colorScheme: "light dark",
        }}
      >
        <h2 style={{ margin: 0, font: "inherit", fontSize: 28 }}>
          {stale ? "A new version is available." : "Something went wrong."}
        </h2>
        <button
          type="button"
          onClick={() => (stale ? window.location.reload() : reset())}
          style={{
            justifySelf: "start",
            padding: 0,
            border: 0,
            background: "none",
            color: "inherit",
            font: "inherit",
            textDecoration: "underline",
            textUnderlineOffset: 4,
            cursor: "pointer",
          }}
        >
          {stale ? "Refresh the page" : "Try again"}
        </button>
      </body>
    </html>
  );
}
