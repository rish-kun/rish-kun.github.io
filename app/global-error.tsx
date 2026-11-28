"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ font: "16px/1.5 system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.25rem" }}>Something went wrong.</h1>
        <p>
          <button type="button" onClick={() => reset()}>
            Try again
          </button>{" "}
          or <a href="/resume.pdf">open the resume (PDF)</a>.
        </p>
      </body>
    </html>
  );
}
