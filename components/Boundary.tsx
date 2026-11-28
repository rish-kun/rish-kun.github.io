import { Reveal } from "./Bits";

const ROWS: [string, boolean][] = [
  ["Prompts", false],
  ["Responses", false],
  ["File contents", false],
  ["Token counts", true],
  ["Model usage", true],
  ["Speed", true],
  ["Session metadata", true],
];

/** What crosses the machine boundary in claude-tracker, one pulse of light per transcript field. */
export default function Boundary() {
  return (
    <Reveal className="bd">
      <div className="bd-head" aria-hidden>
        <span>
          My machine <span className="num">cctrack, Rust</span>
        </span>
        <span>
          Team API <span className="num">Go, Postgres</span>
        </span>
      </div>
      <ul className="bd-rows">
        {ROWS.map(([name, leaves], i) => (
          <li key={name} data-leaves={leaves} style={{ ["--i" as string]: i }} tabIndex={0}>
            <span className="bd-name">{name}</span>
            <span className="bd-track" aria-hidden>
              <span className="bd-pulse" />
            </span>
            <span className="bd-out">{leaves ? "uploaded" : "never leaves"}</span>
          </li>
        ))}
      </ul>
      <p className="bd-foot">
        The CLI parses Claude Code transcripts locally. Only the counts cross the line; a Claude
        Code plugin gates each session on login and uploads after every turn.
      </p>
    </Reveal>
  );
}
