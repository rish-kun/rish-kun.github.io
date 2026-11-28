import { Figure } from "@/components/ui";
import s from "./figures.module.css";

/**
 * claude-tracker: the privacy boundary. Two things stay on the machine, two
 * sit across the wire; the dashed accent line is the only thing data crosses.
 */
const cells = [
  { where: "on your machine", name: "Session transcripts", what: "Claude Code, local files" },
  { where: "on your machine", name: "cctrack", what: "Rust CLI and Claude Code plugin" },
  { where: "over the wire", name: "Go API", what: "Neon Postgres, Google OAuth", cross: true },
  { where: "over the wire", name: "Dashboard", what: "React, admin device approval" },
];

export function BoundaryFigure({ label = "Fig. 1", className }: { label?: string; className?: string }) {
  return (
    <div className={className}>
      <Figure label={label} caption="What leaves the machine, and what never does.">
        <ol className={s.flow} aria-label="Data flow, from local session transcripts to the shared dashboard">
          {cells.map((c) => (
            <li key={c.name} className={c.cross ? `${s.cell} ${s.cross}` : s.cell}>
              <span className={s.where}>{c.where}</span>
              <span className={s.name}>{c.name}</span>
              <span className={s.what}>{c.what}</span>
            </li>
          ))}
        </ol>
        {/* the legend sits on the page, below the sunk strip */}
      </Figure>
      <dl className={s.legend}>
        <div>
          <dt>Stays local</dt>
          <dd>Prompts, responses and file contents.</dd>
        </div>
        <div className={s.crosses}>
          <dt>Crosses the dashed line</dt>
          <dd>Token counts, model usage, speed and session metadata.</dd>
        </div>
      </dl>
    </div>
  );
}
