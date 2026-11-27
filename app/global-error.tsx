"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const stale =
    error.message?.includes("Loading chunk") ||
    error.message?.includes("ChunkLoadError");

  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", padding: "4rem 1.5rem", maxWidth: "36rem", margin: "0 auto" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>
          {stale ? "A newer version of this page is available" : "This page failed to render"}
        </h1>
        <p style={{ marginTop: "1rem" }}>
          <button
            type="button"
            onClick={() => (stale ? window.location.reload() : reset())}
            style={{ textDecoration: "underline", font: "inherit" }}
          >
            {stale ? "Reload the page" : "Try again"}
          </button>
        </p>
      </body>
    </html>
  );
}
