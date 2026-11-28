import { NoteRef, Noted, TextLink } from "@/components/ui";
import { Boundaries, Cite, DataTable, Figure, Sources, Steps, longform } from "@/components/research";
import type { ResearchMeta } from "./types";

/**
 * Source: the harness entry in docs/copy/portfolio-copy.md. Design notes only:
 * the repository is private and no numbers or results are quoted.
 */
export const meta: ResearchMeta = {
  slug: "self-evolving-agent-harness",
  title: "A self-evolving agent harness",
  date: "2026",
  type: "Notes",
  status: "In progress",
  summary:
    "Design notes on a fixed kernel, small plugins, a proposer and a noise gate. No results claimed.",
  abstract:
    "Design notes for a domain-agnostic harness that improves an agent by search. A fixed loop (the kernel) runs an ordered list of small plugins; a proposer model reads prior runs and suggests one change at a time; a gate keeps the change only if it beats measured noise on paired tasks. These notes cover the design and the trust boundaries. I don’t claim results yet.",
  tags: ["Agents", "Evals", "Sandboxing"],
  evidence: { value: "—", caption: "no results claimed yet" },
  hasResults: false,
  project: "self-evolving-agent-harness",
  links: [],
};


/**
 * Design notes only. Every statement traces to the harness entry in
 * docs/copy/portfolio-copy.md (from the private README). No numbers, no results.
 */
export const Body = longform([
  {
    id: "idea",
    title: "The idea",
    body: (
      <>
        <p>
          The harness improves an agent by search instead of by hand. A fixed agent loop, which I call the kernel,
          runs an ordered list of small plugins. A proposer model reads prior runs and suggests one change at a time.
          A gate decides whether that change stays.
          <Cite id="a" />
        </p>
        <Figure n={1} caption="One iteration of the search. The proposer changes one thing; the gate decides.">
          <Steps
            items={[
              { title: "Propose", text: "The proposer model reads prior runs and suggests one change." },
              { title: "Run pairs", text: "The change is tried on paired tasks: same task, same seed." },
              { title: "Gate", text: "The result is compared with noise measured from repeated baseline runs." },
              { title: "Keep or drop", text: "The change stays only if it beats that noise." },
            ]}
          />
        </Figure>
        <p>
          It is written in Python and is domain-agnostic: the same loop is meant to work whatever the agent is being
          asked to do.
        </p>
      </>
    ),
  },
  {
    id: "gate",
    title: "The noise gate",
    body: (
      <>
        <p>
          The gate keeps a change only if it beats measured noise on paired tasks. Paired means the same task with the
          same seed. The noise is calibrated from repeated baseline runs, so the gate knows how much a score moves
          when nothing has changed.
        </p>
        <p>The two parts of the agent change at different rates and under different bars.</p>
        <DataTable
          n={1}
          caption="What the search is allowed to change, and how hard it is to get a change kept."
          head={["Part", "Changes", "Bar"]}
          align={["left", "left", "left"]}
          rows={[
            ["Plugins", "Every iteration", "Beat measured noise"],
            ["Kernel", "Rarely, after plugin search plateaus", "A higher bar"],
          ]}
        />
      </>
    ),
  },
  {
    id: "core",
    title: "A core that names no domain",
    body: (
      <>
        <p>
          The core never names a domain, a tool, a language or an answer format, and a grep test enforces that. What
          a task means lives in swappable evaluator modules. Two ship with the harness: a toy evaluator and a codegen
          evaluator.
        </p>
      </>
    ),
  },
  {
    id: "trust",
    title: "Trust boundaries",
    body: (
      <>
        <p>
          Trust is split across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per
          task. Model and tool calls are brokered by the host over JSON lines, and network egress is allow-listed.
        </p>
        <Figure
          n={2}
          caption="The three boundaries. Solid outline: the host process. Dashed outline: a sandbox. The figure shows only the channel these notes describe."
        >
          <Boundaries
            host={{ name: "Host CLI process", text: "Brokers every model and tool call." }}
            channel={{ name: "JSON lines", text: "model and tool calls" }}
            sandboxes={[
              { name: "Core", text: "In its own sandbox." },
              { name: "Workers", text: "One sandbox per task.", many: true },
            ]}
            outside={{
              rule: "allow-listed egress",
              text: "Claude, or any OpenAI-compatible backend, including local Ollama or vLLM.",
            }}
          />
        </Figure>
        <p>
          There is also an offline demo that runs on mock models, so the whole loop can be shown without a model
          backend.
        </p>
      </>
    ),
  },
  {
    id: "splits",
    title: "What the proposer never sees",
    body: (
      <>
        <Noted
          n={1}
          note={
            <>
              The same idea as the calibration and held-out split in my{" "}
              <TextLink href="/research/evaluating-semantic-caching/">semantic caching study</TextLink>.
            </>
          }
        >
          Data is split into search, validation and test sets. The proposer never sees validation or test.
          <NoteRef n={1} />
        </Noted>
        <p>Test runs only for the final report, and every look at it is logged.</p>
      </>
    ),
  },
  {
    id: "status",
    title: "Status",
    body: (
      <>
        <p>
          In progress. These notes describe the design, not an outcome: I don’t claim results, and there are no
          numbers on this page for that reason. The repository is private, so there is no link.
        </p>
      </>
    ),
  },
  {
    id: "sources",
    title: "Sources",
    body: (
      <>
        <Sources items={[{ id: "a", title: "The harness README", detail: "private repository, not linked" }]} />
        <p className="text-small text-ink-3">
          The project summary is on the{" "}
          <TextLink href="/projects/self-evolving-agent-harness/">harness project page</TextLink>.
        </p>
      </>
    ),
  },
]);
