import type { ReactNode } from "react";
import { Table, TextLink } from "@/components/ui";
import { Article, Box, Cite, Figure, Flow, NoteRef, Notes, Panel, Sources, sectionHeadings, type Source } from "@/components/research";
import { projectHref } from "@/content/projects";
import type { EntryProperty } from "../bodies";
import meta from "./meta";

/*
 * Design notes only. The repository is private, so the single source is its
 * README. No numbers, no results, no link, and nothing about how well the
 * harness works: none of that is public. Keep it that way until it is.
 */

export const properties: EntryProperty[] = [
  { label: "Project", value: <TextLink href={projectHref("agent-harness")}>Agent harness</TextLink> },
  { label: "Stage", value: "Design notes" },
  { label: "Results", value: "None claimed" },
  { label: "Code", value: "Private" },
];

const notes: ReactNode[] = [
  <>Paired means the same task and same seed on both sides of the comparison.</>,
  <>A grep test enforces this, failing if the core names a domain, tool, language, or answer format.</>,
];
const N = ({ n }: { n: number }) => <NoteRef n={n}>{notes[n - 1]}</NoteRef>;

const sources: Source[] = [
  {
    title: "The harness README (private repository)",
    detail: "The only source for these notes.",
  },
];

const S = sectionHeadings(meta);

export default function Body() {
  return (
    <Article slug={meta.slug}>
      <S id="building" />
      <p>
        I’m building a Python harness that modifies an agent incrementally and measures each change before keeping it.
        <Cite n={1} /> A fixed loop (the <strong>kernel</strong>) runs an ordered list of small{" "}
        <strong>plugins</strong>. A <strong>proposer</strong> model inspects prior runs and suggests one change at a
        time, and a <strong>gate</strong> decides whether it stays.
      </p>
      <p>
        Most of the design focuses on that gate. Any loop that edits and reruns an agent will surface lucky runs that
        look like gains, so the harness is built around proving an improvement is real.
      </p>

      <S id="loop" />
      <Figure
        n={1}
        caption="One iteration. Limiting the proposer to one change keeps each measured delta attributable."
      >
        <Panel>
          <Flow
            label="One iteration of the harness"
            steps={[
              { title: "Read", text: "The proposer inspects past run results." },
              { title: "Propose", text: "It suggests one targeted change." },
              { title: "Run", text: "The change runs on paired tasks (same task, same seed)." },
              { title: "Gate", text: "Does it beat measured baseline noise?" },
            ]}
            outcomes={[
              { title: "Yes: keep it", text: "The change stays." },
              { title: "No: drop it", text: "The agent reverts to baseline.", dropped: true },
            ]}
          />
        </Panel>
      </Figure>
      <p>The two layers of the agent change at different rates:</p>
      <Figure kind="Table" n={1} caption="What the search can change, and when.">
        <Table stack label="What changes, and when">
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">What it is</th>
              <th scope="col" className="r">
                Changes
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Plugins</th>
              <td>Ordered list of small components run by the kernel.</td>
              <td className="t" data-label="Changes">Every iteration</td>
            </tr>
            <tr>
              <th scope="row">Kernel</th>
              <td>Fixed agent loop. Changes only after plugin search plateaus, under a higher bar.</td>
              <td className="t" data-label="Changes">Rarely</td>
            </tr>
          </tbody>
        </Table>
      </Figure>

      <S id="gate" />
      <p>
        The gate retains a change only if it beats measured noise on paired tasks.
        <N n={1} /> Noise is measured directly by repeating baseline runs with no edits and recording run-to-run
        variance.
      </p>
      <p>
        Agent scores fluctuate on their own. Accepting any single higher run would accumulate noise. Pairing removes
        task and seed variance from the comparison, and baseline noise sets the minimum delta required to count.
      </p>

      <S id="splits" />
      <p>Tasks are divided into three splits, and the proposer sees only one.</p>
      <Figure kind="Table" n={2} caption="The three splits. Every access to the test split is logged.">
        <Table stack label="The three splits">
          <thead>
            <tr>
              <th scope="col">Split</th>
              <th scope="col">How it is used</th>
              <th scope="col" className="r">
                Proposer sees it
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Search</th>
              <td>Used by the proposer.</td>
              <td className="t" data-label="Proposer sees it">Yes</td>
            </tr>
            <tr>
              <th scope="row">Validation</th>
              <td>Held out from the proposer.</td>
              <td className="t" data-label="Proposer sees it">Never</td>
            </tr>
            <tr>
              <th scope="row">Test</th>
              <td>Run only for the final report.</td>
              <td className="t" data-label="Proposer sees it">Never</td>
            </tr>
          </tbody>
        </Table>
      </Figure>
      <p>
        If the proposer could read validation or test outputs, it would overfit them and invalidate the final score.
        Both stay hidden, test runs only for the final report, and every access is logged.
      </p>

      <S id="core" />
      <p>
        The core never names a domain, tool, language, or answer format.
        <N n={2} /> Task semantics live in swappable evaluator modules; a toy evaluator and a codegen evaluator ship
        with it.
      </p>
      <p>
        Separating search from domain logic means targeting a new task requires swapping the evaluator, not editing the
        core.
      </p>

      <S id="trust" />
      <p>
        Trust is isolated across three boundaries: a host CLI process, a sandboxed core, and one sandboxed worker per
        task.
      </p>
      <Figure
        n={2}
        caption="Three trust boundaries. Sandboxes never call models or tools directly; the host brokers all calls over JSON lines with allow-listed network egress."
      >
        <Panel>
          <div
            className="rs-bounds"
            role="img"
            aria-label="A host CLI process contains a broker for model and tool calls. Two kinds of sandbox talk to it over JSON lines: the core in its own sandbox, and one sandboxed worker per task. Network egress is allow-listed."
          >
            <Box title="Host CLI process" note="Brokers all model and tool calls.">
              <div className="rs-bounds-in">
                <Box sandbox title="Core" note="Sandboxed; domain-agnostic." />
                <Box sandbox title="Workers" note="One sandbox per task.">
                  <div className="rs-workers" aria-hidden="true">
                    <span>task</span>
                    <span>task</span>
                    <span>task</span>
                  </div>
                </Box>
              </div>
              <div className="rs-wire">JSON lines</div>
              <div className="rs-broker">
                <b>Broker.</b> Receives model and tool calls from sandboxes.
              </div>
            </Box>
            <div className="rs-egress">Allow-listed network egress</div>
            <ul className="rs-bounds-key" aria-hidden="true">
              <li>
                <i /> Process
              </li>
              <li>
                <i className="dash" /> Sandbox
              </li>
            </ul>
          </div>
        </Panel>
      </Figure>

      <S id="backends" />
      <p>
        The harness works with Claude and any OpenAI-compatible server (including local Ollama or vLLM), plus an offline
        demo that runs the full loop on mock models.
      </p>

      <Notes items={notes} />
      <Sources items={sources} />
    </Article>
  );
}
