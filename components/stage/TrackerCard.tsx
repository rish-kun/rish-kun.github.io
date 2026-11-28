import type { CSSProperties } from "react";
import { StageCard } from "./Card";

/* Illustrative figures. The card carries the "sample data" badge. */
const people = [
  { name: "asha", sessions: 41, a: 46, b: 16 },
  { name: "kabir", sessions: 36, a: 31, b: 17 },
  { name: "meera", sessions: 29, a: 20, b: 17 },
  { name: "dev", sessions: 22, a: 9, b: 12 },
];

const w = (n: number) => ({ width: `${n}%` }) as CSSProperties;

/** claude-tracker: the team usage dashboard. */
export function TrackerCard() {
  return (
    <StageCard
      href="/projects/claude-tracker/"
      label="claude-tracker: a team dashboard of Claude Code plan usage per person. Open the project."
      title="cctrack · team usage"
      sample
      chip={{ text: "Only counts leave the machine", at: "top-left" }}
      className="card--tracker"
    >
      <div className="tk-sum">
        <p>
          <b>128</b>sessions this week
        </p>
        <p>
          <b>4</b>people on the plan
        </p>
        <p>
          <b>3</b>models in use
        </p>
      </div>
      <ul className="tk-rows">
        {people.map((p) => (
          <li key={p.name}>
            <span className="tk-name">{p.name}</span>
            <span className="tk-bar">
              <i className="tk-a" style={w(p.a)} />
              <i className="tk-b" style={w(p.b)} />
            </span>
            <span className="tk-num">{p.a + p.b}%</span>
            <span className="tk-ses">{p.sessions} sessions</span>
          </li>
        ))}
      </ul>
      <div className="card-foot">
        <span className="tk-legend">
          <i className="tk-a" />
          Opus
          <i className="tk-b" />
          Sonnet
        </span>
        <span>Uploaded: token counts, model, speed, session metadata</span>
      </div>
    </StageCard>
  );
}
