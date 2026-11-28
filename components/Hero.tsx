"use client";

import { useEffect, useMemo, useState } from "react";
import { config } from "@/config";
import { monthParts } from "@/lib/timeline";
import CityCanvas from "./CityCanvas";
import { LastPush, PilaniTime } from "./LiveMeta";
import Numeral from "./Numeral";
import { useTimeline } from "./TimelineData";

const FEATURED_LINES: Record<string, string> = {
  "claude-tracker": "A team Claude Code usage tracker in Rust and Go",
  "semantic-cache": "A C++20 semantic cache with SIMD search",
};

export default function Hero({ poster }: { poster: React.ReactNode }) {
  const { state, city, slots } = useTimeline();
  const [highlight, setHighlight] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);

  // Under reduced motion the city is a still frame, so there is nothing to pause.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const summary = useMemo(() => {
    if (state.status !== "ready") return null;
    const months = state.data.months;
    const first = monthParts(months[0].month);
    return {
      total: months.reduce((sum, month) => sum + month.total, 0),
      since: `${first.name} ${first.year}`,
    };
  }, [state]);

  const view = useMemo(() => ({ from: 0, active: -1, hover: -1, highlight, mono: 1, follow: false }), [highlight]);

  return (
    <header className="hero">
      <div className="hero-field" aria-hidden="true" />
      <div className="hero-city">
        {poster}
        <CityCanvas mode="ambient" months={city} view={view} paused={paused} onReady={setLive} />
      </div>

      <div className="hero-meta">
        <PilaniTime />
        <LastPush />
      </div>

      <div className="hero-copy">
        <p className="eyebrow">{config.eyebrow}</p>
        <h1>
          Rishit <span>Verma</span>
        </h1>
        <p className="hero-line">{config.positioning}</p>
        <ul className="hero-links">
          <li>
            <a className="button" href={config.resume}>
              Resume (PDF)
            </a>
          </li>
          <li>
            <a href={config.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href={config.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${config.email}`}>Email</a>
          </li>
        </ul>
      </div>

      <nav className="hero-featured" aria-label="Featured projects">
        <p className="label">Start here</p>
        {config.featured.map((project) => {
          const slot = slots.get(project.timelineLabel ?? "") ?? -1;
          const light = () => setHighlight(slot);
          const dim = () => setHighlight(-1);
          return (
            <a
              key={project.name}
              href={`#${project.name}`}
              onMouseEnter={light}
              onMouseLeave={dim}
              onFocus={light}
              onBlur={dim}
            >
              <span
                className="dot"
                style={slot > 0 ? { background: `var(--series-${slot})` } : undefined}
                aria-hidden="true"
              />
              <strong>{project.name}</strong>
              <span>{FEATURED_LINES[project.name]}</span>
            </a>
          );
        })}
      </nav>

      <div className="hero-hud">
        {summary && (
          <p>
            <Numeral value={summary.total} />
            <span>
              commits since {summary.since}.<br />
              {live ? "Each light is one of them." : "Monthly totals, drawn as columns."}
            </span>
          </p>
        )}
        {live && !still && (
          <button type="button" className="hud-button" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play motion" : "Pause motion"}
          </button>
        )}
      </div>
    </header>
  );
}
