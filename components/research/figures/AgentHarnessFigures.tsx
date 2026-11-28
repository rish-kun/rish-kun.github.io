import { Strip } from "./Strip";

/** Figures for "A self-evolving agent harness". Structure only; no measurements. */

export function LoopFigure() {
  return (
    <Strip
      label="One iteration of the harness"
      cells={[
        { where: "1 propose", name: "Proposer", what: "A model reads past results and suggests one change" },
        { where: "2 run", name: "Kernel and plugins", what: "The fixed loop runs the ordered plugin list" },
        { where: "3 compare", name: "Paired tasks", what: "Same task, same seed, against the baseline" },
        { where: "4 keep or drop", name: "Gate", what: "Kept only if it beats measured noise", cross: true, hot: true },
      ]}
    />
  );
}

export function TrustFigure() {
  return (
    <Strip
      label="The three trust boundaries"
      cells={[
        { where: "sandboxed", name: "Core", what: "In its own sandbox" },
        { where: "sandboxed", name: "Workers", what: "One sandbox per task" },
        {
          where: "host",
          name: "Host CLI process",
          what: "Brokers model and tool calls over JSON lines",
          cross: true,
          hot: true,
        },
        { where: "network", name: "Egress", what: "Allow-listed only", cross: true, hot: true },
      ]}
    />
  );
}
