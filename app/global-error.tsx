"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeContent: "center",
          gap: "1rem",
          padding: "1.5rem",
          background: "#ff5a1f",
          color: "#0a0a0a",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "2.5rem", lineHeight: 1 }}>This page failed to load.</h1>
        <p style={{ margin: 0 }}>
          <button
            type="button"
            onClick={() => (typeof reset === "function" ? reset() : window.location.reload())}
            style={{
              font: "inherit",
              fontWeight: 700,
              padding: "0.6rem 1rem",
              border: 0,
              borderRadius: "999px",
              background: "#0a0a0a",
              color: "#ff5a1f",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </p>
      </body>
    </html>
  );
}
