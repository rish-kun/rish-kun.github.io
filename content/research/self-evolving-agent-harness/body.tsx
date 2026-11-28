import type { ReactNode } from "react";
import { Mark, Note, StatusBadge, TextLink } from "@/components/ui";
import { Caption, Cite, NoteRef, entryKit, type Source } from "@/components/research";
import { projectHref } from "@/content/projects";
import type { EntryCard, EntryProperty } from "../bodies";
import meta from "./meta";
import { BoundsExhibit, LoopExhibit, PRIVATE, PartsExhibit, SplitsExhibit } from "./exhibits";

/*
 * Design notes only. The repository is private, so the single source is its
 * README. No numbers, no results, no link, and nothing about how well the
 * harness works: none of that is public. Keep it that way until it is.
 *
 * The exhibits are design artefacts (the loop, the parts, the splits, the
 * boundaries). None of them shows output.
 */

export const properties: EntryProperty[] = [
  { label: "Project", value: <TextLink href={projectHref("agent-harness")}>Agent harness</TextLink> },
  { label: "Stage", value: "Design notes" },
  { label: "Results", value: "None claimed" },
  { label: "Code", value: <StatusBadge tone="ring">Private</StatusBadge> },
];

export const card: EntryCard = { footnote: PRIVATE };

/** Shown under the abstract, before anything else. */
export const intro = (
  <Note title="Read this first">
    These are design notes. The repository is private and I’m not publishing numbers yet, so nothing here says the
    harness makes an agent better. It describes how the harness decides.
  </Note>
);

export const notes: ReactNode[] = [
  <>Paired means the same task and the same seed on both sides of the comparison.</>,
  <>A grep test enforces this: it fails if the core names a domain, a tool, a language or an answer format.</>,
];
const N = ({ n }: { n: number }) => <NoteRef n={n}>{notes[n - 1]}</NoteRef>;

export const sources: Source[] = [
  {
    title: "The harness README (private repository)",
    detail: "The only source for these notes. It is not public, so there is no link.",
  },
];

const { Row, S } = entryKit(meta);

export default function Body() {
  return (
    <>
      <Row id="building" paneLabel="one iteration of the harness" pane={<LoopExhibit />}>
        <p>
          I’m building a harness in Python that changes an agent a little at a time and measures each change before
          keeping it.
          <Cite n={1} /> The agent is a fixed loop, the <strong>kernel</strong>, that runs an ordered list of small{" "}
          <strong>plugins</strong>. A <strong>proposer</strong> model <Mark to="lp-read">reads past results</Mark> and{" "}
          <Mark to="lp-propose">proposes one change at a time</Mark>. A <strong>gate</strong>{" "}
          <Mark to="lp-gate">decides whether that change stays</Mark>.
        </p>
        <p>
          Most of the design is about the last step. A loop that edits an agent and reruns it can easily find changes
          that look like improvements, so the harness is built around what it takes for one to count.
        </p>
        <Caption n={1}>
          One iteration. The proposer changes one thing, so a measured difference belongs to that change.
        </Caption>
      </Row>

      <Row id="loop" paneLabel="what changes, and when" pane={<PartsExhibit />}>
        <p>
          The <Mark to="pt-plugins">two parts of the agent</Mark> change at very different rates:
        </p>
        <Caption kind="Table" n={1}>
          What the search is allowed to change, and when.
        </Caption>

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
      </Row>

      <Row id="splits" paneLabel="the three task splits" pane={<SplitsExhibit />}>
        <p>
          The tasks are split three ways, and the proposer sees <Mark to="sp-search">only one of them</Mark>.
        </p>
        <Caption kind="Table" n={2}>
          The three splits. Every look at the test split is logged.
        </Caption>
        <p>
          A proposer that could read the validation or test results would fit them, and the final number would stop
          meaning anything. So it never sees them, the{" "}
          <Mark to="sp-test">test split runs only for the final report</Mark>, and every look at it is written down.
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
      </Row>

      <Row id="trust" paneLabel="the three trust boundaries" pane={<BoundsExhibit />}>
        <p>
          Trust is separated across three boundaries: a <Mark to="tb-host">host CLI process</Mark>, a{" "}
          <Mark to="tb-core">core in its own sandbox</Mark>, and{" "}
          <Mark to="tb-workers">one sandboxed worker per task</Mark>.
        </p>
        <Caption n={2}>
          Three trust boundaries. Nothing inside a sandbox calls a model or a tool directly: the host brokers those calls
          over JSON lines, and <Mark to="tb-egress">network egress is allow-listed</Mark>.
        </Caption>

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
          way the <TextLink href="/research/evaluating-semantic-caching/">semantic caching eval</TextLink> is written up.
        </p>
      </Row>
    </>
  );
}
