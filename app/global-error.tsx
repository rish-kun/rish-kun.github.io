"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <div className="fault">
          <h2>Something went wrong on this page.</h2>
          <button type="button" className="btn" onClick={() => reset()}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
