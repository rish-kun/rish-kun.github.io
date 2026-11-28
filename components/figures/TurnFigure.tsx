import { Figure } from "@/components/ui";
import s from "./diagrams.module.css";

/**
 * claude-tracker: one turn, end to end. Three lanes; each step sits in the
 * lane where it happens, so the path steps down and to the right. The dashed
 * accent line is the same boundary as in BoundaryFigure.
 */
const lanes = ["on your machine", "over the wire · Go API", "over the wire · dashboard"];

const steps: { lane: 0 | 1 | 2; name: string; what: React.ReactNode }[] = [
  { lane: 0, name: "A turn ends", what: "The Claude Code plugin’s hook runs. Session work is gated on an active login." },
  { lane: 0, name: "cctrack reads the transcript", what: "The Rust CLI parses the session file where it is." },
  { lane: 1, name: "Counts are uploaded", what: "Token counts, model usage, speed and session metadata. Nothing else." },
  {
    lane: 1,
    name: "The API checks the caller",
    what: (
      <>
        Google sign-in, limited to allowed domains or emails. An older CLI gets <code>426 Upgrade Required</code> and holds
        its usage until it is updated.
      </>
    ),
  },
  { lane: 1, name: "Stored in Postgres", what: "Neon Postgres behind the Go API." },
  { lane: 2, name: "Shown to the team", what: "The React dashboard. Admins approve and revoke device keys from it." },
];

export function TurnFigure({ label = "Fig. 1", className }: { label?: string; className?: string }) {
  return (
    <Figure className={className} label={label} caption="One turn, from the end of a Claude Code response to the team dashboard.">
      <div className={s.lanes} role="list" aria-label="Six steps, from the machine to the dashboard">
        {lanes.map((l, i) => (
          <div key={l} className={s.laneHead} data-wire={i > 0 ? "" : undefined} data-cross={i === 1 ? "" : undefined} aria-hidden="true">
            {l}
          </div>
        ))}
        {steps.flatMap((step, r) =>
          [0, 1, 2].map((lane) => {
            const here = lane === step.lane;
            return (
              <div
                key={`${r}-${lane}`}
                className={s.slot}
                role={here ? "listitem" : "presentation"}
                data-row={r + 1}
                data-step={here ? r + 1 : undefined}
                data-first={lane === 0 ? "" : undefined}
                data-cross={lane === 1 ? "" : undefined}
                data-wire={here && lane > 0 ? "" : undefined}
              >
                {here ? (
                  <>
                    <span className={s.where}>{lanes[lane]}</span>
                    <span className={s.n} aria-hidden="true">
                      {r + 1}
                    </span>
                    <span className={s.name}>{step.name}</span>
                    <span className={s.what}>{step.what}</span>
                  </>
                ) : null}
              </div>
            );
          }),
        )}
      </div>
    </Figure>
  );
}
