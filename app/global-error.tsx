"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Something went wrong.</h2>
          <p style={{ marginBottom: 16 }}>
            <a href="/plain/">Read the plain version</a> or{" "}
            <button type="button" onClick={() => (reset ? reset() : window.location.reload())}>
              try again
            </button>
            .
          </p>
        </div>
      </body>
    </html>
  );
}
