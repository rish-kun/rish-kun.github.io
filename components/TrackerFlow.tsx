"use client";

import { useEffect, useRef, useState } from "react";

const ROWS: { name: string; crosses: boolean }[] = [
  { name: "Prompts", crosses: false },
  { name: "Responses", crosses: false },
  { name: "File contents", crosses: false },
  { name: "Token counts", crosses: true },
  { name: "Model usage", crosses: true },
  { name: "Speed", crosses: true },
  { name: "Session metadata", crosses: true },
];

/** What cctrack reads on the machine, and the little that crosses the network. */
export default function TrackerFlow() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="flow reveal" ref={ref} data-in={seen} data-live={live}>
      <div className="flow-heads label">
        <span>
          <b>On my machine</b> · cctrack reads the transcripts
        </span>
        <span>
          <b>Leaves it</b>
        </span>
      </div>

      <ul className="flow-rows">
        {ROWS.map((r, i) => (
          <li key={r.name} className="flow-row" data-crosses={r.crosses} style={{ ["--i" as string]: i }}>
            <span className="name">{r.name}</span>
            <span className="flow-track" aria-hidden>
              <span className="flow-line" />
              {r.crosses ? (
                <span className="flow-dot" />
              ) : (
                <>
                  <span className="flow-stop" />
                  {i === 1 && <span className="flow-note label">never uploaded</span>}
                </>
              )}
            </span>
            <span className="sr-only">{r.crosses ? "is uploaded" : "stays on the machine"}</span>
          </li>
        ))}
      </ul>

      <div className="flow-chain">
        <span className="label">Parsed locally by a standalone Rust CLI, after every turn.</span>
        <ol>
          <li>Go API</li>
          <li>Postgres</li>
          <li>React dashboard</li>
        </ol>
      </div>
    </div>
  );
}
