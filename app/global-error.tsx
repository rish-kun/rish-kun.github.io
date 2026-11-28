"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "3rem 1.5rem" }}>
        <h1 style={{ fontSize: "1.5rem" }}>Something went wrong</h1>
        <p>
          <button type="button" onClick={() => reset()} style={{ font: "inherit", textDecoration: "underline" }}>
            Try again
          </button>{" "}
          or <a href="/">reload the page</a>.
        </p>
      </body>
    </html>
  );
}
