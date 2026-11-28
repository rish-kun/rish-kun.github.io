import type { ReactNode } from "react";
import { Note, StatusBadge, Table, TextLink } from "@/components/ui";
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
  { label: "Code", value: <StatusBadge tone="ring">Private</StatusBadge> },
];

const notes: ReactNode[] = [
  <>Paired means the same task and the same seed on both sides of the comparison.</>,
  <>A grep test enforces this: it fails if the core names a domain, a tool, a language or an answer format.</>,
];
const N = ({ n }: { n: number }) => <NoteRef n={n}>{notes[n - 1]}</NoteRef>;

const sources: Source[] = [
  {
    title: "The harness README (private repository)",
    detail: "The only source for these notes. It is not public, so there is no link.",
  },
];

const S = sectionHeadings(meta);

export default function Body() {
  return (
    <Article>
      <Note title="Read this first">
        These are design notes. The repository is private and I’m not publishing numbers yet, so nothing here says the
        harness makes an agent better. It describes how the harness decides.
      </Note>

      <S id="building" />
      <p>
        I’m building a harness in Python that changes an agent a little at a time and measures each change before
        keeping it.
        <Cite n={1} /> The agent is a fixed loop, the <strong>kernel</strong>, that runs an ordered list of small{" "}
        <strong>plugins</strong>. A <strong>proposer</strong> model reads past results and proposes one change at a
        time. A <strong>gate</strong> decides whether that change stays.
      </p>
      <p>
        Most of the design is about the last step. A loop that edits an agent and reruns it can easily find changes
        that look like improvements, so the harness is built around what it takes for one to count.
      </p>

      <S id="loop" />
      <Figure
        n={1}
        caption="One iteration. The proposer changes one thing, so a measured difference belongs to that change."
      >
        <Panel>
          <Flow
            label="One iteration of the harness"
            steps={[
              { title: "Read", text: "The proposer reads the results of past runs." },
              { title: "Propose", text: "It proposes one change." },
              { title: "Run", text: "The change runs on paired tasks: same task, same seed." },
              { title: "Gate", text: "Does it beat the measured noise?" },
            ]}
            outcomes={[
              { title: "Yes: keep it", text: "The change stays." },
              { title: "No: drop it", text: "The agent stays as it was." },
            ]}
          />
        </Panel>
      </Figure>
      <p>The two parts of the agent change at very different rates:</p>
      <Figure kind="Table" n={1} caption="What the search is allowed to change, and when.">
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
              <td>An ordered list of small pieces the kernel runs.</td>
              <td className="t">Every iteration</td>
            </tr>
            <tr>
              <th scope="row">Kernel</th>
              <td>The fixed agent loop. It changes only after the plugin search plateaus, and under a much higher bar.</td>
              <td className="t">Rarely</td>
            </tr>
          </tbody>
        </Table>
      </Figure>

      <S id="gate" />
      <p>
        The gate keeps a change only if it beats measured noise on paired tasks.
        <N n={1} /> The noise is measured, not assumed: the harness repeats baseline runs and looks at how much they
        differ from each other with no change at all.
      </p>
      <p>
        The reason is simple. An agent’s score moves from run to run on its own. If the gate accepted any change that
        scored higher once, the search would collect lucky runs. Pairing removes the difference between tasks and seeds
        from the comparison, and the noise measurement sets how large a difference has to be before it counts.
      </p>

      <S id="splits" />
      <p>The tasks are split three ways, and the proposer sees only one of them.</p>
      <Figure kind="Table" n={2} caption="The three splits. Every look at the test split is logged.">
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
              <td>What the proposer works from.</td>
              <td className="t">Yes</td>
            </tr>
            <tr>
              <th scope="row">Validation</th>
              <td>Held back from the proposer.</td>
              <td className="t">Never</td>
            </tr>
            <tr>
              <th scope="row">Test</th>
              <td>Run only by the final report.</td>
              <td className="t">Never</td>
            </tr>
          </tbody>
        </Table>
      </Figure>
      <p>
        A proposer that could read the validation or test results would fit them, and the final number would stop
        meaning anything. So it never sees them, the test split runs only for the final report, and every look at it is
        written down.
      </p>

      <S id="core" />
      <p>
        The core never names a domain, a tool, a language or an answer format.
        <N n={2} /> What the agent works on comes from swappable evaluator modules. Two ship with it: a toy evaluator
        and a codegen evaluator.
      </p>
      <p>
        That keeps the search separate from the thing being searched. Pointing the harness at a different kind of task
        means swapping the evaluator, not editing the core.
      </p>

      <S id="trust" />
      <p>
        Trust is separated across three boundaries: a host CLI process, a core in its own sandbox, and one sandboxed
        worker per task.
      </p>
      <Figure
        n={2}
        caption="Three trust boundaries. Nothing inside a sandbox calls a model or a tool directly: the host brokers those calls over JSON lines, and network egress is allow-listed."
      >
        <Panel>
          <div
            className="rs-bounds"
            role="img"
            aria-label="A host CLI process contains a broker for model and tool calls. Two kinds of sandbox talk to it over JSON lines: the core in its own sandbox, and one sandboxed worker per task. Network egress is allow-listed."
          >
            <Box title="Host CLI process" note="Brokers every model call and tool call.">
              <div className="rs-bounds-in">
                <Box sandbox title="Core" note="In its own sandbox. Names no domain." />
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
                <b>Broker.</b> Model and tool calls from the sandboxes arrive here.
              </div>
            </Box>
            <div className="rs-egress">Network egress, allow-listed</div>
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
        The harness talks to any OpenAI-compatible server, which includes local models served by Ollama or vLLM, or to
        Claude. An offline demo runs the whole loop on mock models.
      </p>

      <S id="not-claimed" />
      <ul>
        <li>No results. I’m not saying the harness has made any agent better, on any task.</li>
        <li>No numbers. Nothing about scores, costs, run times or how many changes the gate keeps.</li>
        <li>No link. The repository is private.</li>
      </ul>
      <p>
        When there are results I’m willing to stand behind, they belong in a study with its method and its data, the
        way the{" "}
        <TextLink href="/research/evaluating-semantic-caching/">semantic caching eval</TextLink> is written up.
      </p>

      <Notes items={notes} />
      <Sources items={sources} />
    </Article>
  );
}
