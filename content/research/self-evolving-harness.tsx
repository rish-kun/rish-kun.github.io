import type { ResearchMeta, ResearchSection, ResearchSource } from "./schema";
import { Noted } from "@/components/ui";
import { Callout, Cite, DataTable, Figure, LoopFigure, Pull, TrustFigure } from "@/components/research";

/**
 * Design notes only. The repository is private, so there is no link, and no
 * numbers or results are quoted. Every statement traces to the harness entry
 * in docs/copy/portfolio-copy.md (which cites the private README).
 */
export const meta: ResearchMeta = {
  slug: "self-evolving-harness",
  title: "A self-evolving agent harness",
  date: "2026",
  type: "notes",
  status: "in-progress",
  abstract:
    "Design notes on a fixed agent loop, an ordered list of small plugins, and a proposer that suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks.",
  tags: ["agents", "evals", "sandboxing"],
  links: [],
  project: "self-evolving-harness",
};

export const sections: ResearchSection[] = [
  {
    id: "shape",
    title: "What I’m building",
    body: (
      <>
        <p>
          A harness in Python that iterates on an agent’s own plugins and loop, and keeps a change only when an eval
          says it helped.<Cite n={1} />
        </p>
        <p>
          These are design notes. They describe how the harness is put together and which rules it follows. The work is
          in progress and the repository is private.
        </p>
        <Callout label="Not claimed" tone="cool">
          <p>There are no results on this page. Nothing here says the harness makes an agent better, or by how much.</p>
        </Callout>
      </>
    ),
  },
  {
    id: "kernel",
    title: "A kernel, plugins and a proposer",
    body: (
      <>
        <p>There are three parts.</p>
        <ul>
          <li>
            <strong>The kernel</strong> is a fixed agent loop.
          </li>
          <li>
            <strong>Plugins</strong> are small, and the kernel runs them as an ordered list.
          </li>
          <li>
            <strong>The proposer</strong> is a model that reads earlier runs and suggests one change at a time.
          </li>
        </ul>
        <DataTable
          n={1}
          caption="What is allowed to change, and when."
          columns={[{ label: "Part" }, { label: "Changes" }, { label: "Bar" }]}
          rows={[
            ["Plugins", "Every iteration", "Beat measured noise on paired tasks"],
            ["Kernel", "Rarely, and only after the plugin search plateaus", "A higher bar"],
          ]}
        />
      </>
    ),
  },
  {
    id: "gate",
    title: "The noise gate",
    body: (
      <>
        <Noted
          note={
            <>
              <b>Paired</b> means the same task with the same seed. The noise is calibrated from repeated baseline
              runs.
            </>
          }
        >
          <p>
            A proposed change does not get in because one run looked better. A gate keeps it only if it beats measured
            noise on paired tasks.
          </p>
        </Noted>
        <Figure
          n={1}
          caption="One iteration of the plugin search."
          label="The proposer reads earlier runs and suggests one change. The change is run on paired tasks: the same task and the same seed, with and without it. The gate asks whether the difference is larger than the noise measured from repeated baseline runs. If yes, the change is kept. If no, it is dropped."
        >
          <LoopFigure />
        </Figure>
        <Pull>One change at a time, kept only if it beats the noise.</Pull>
      </>
    ),
  },
  {
    id: "splits",
    title: "Splits the proposer cannot see",
    body: (
      <>
        <p>The data is split into search, validation and test sets, and the proposer is kept away from two of them.</p>
        <DataTable
          n={2}
          caption="The three splits."
          columns={[{ label: "Split" }, { label: "Proposer sees it" }, { label: "Rule" }]}
          rows={[
            ["Search", "Yes", "The runs the proposer reads come from here"],
            ["Validation", "No", "Never shown to the proposer"],
            ["Test", "No", "Run only for the final report. Every look is logged"],
          ]}
        />
      </>
    ),
  },
  {
    id: "trust",
    title: "Three trust boundaries",
    body: (
      <>
        <Noted
          tone="cool"
          note={<>Model and tool calls travel to the host as JSON lines. Network egress is allow-listed.</>}
        >
          <p>
            Trust is separated across three boundaries: a host CLI process, a core in its own sandbox, and one
            sandboxed worker per task. The host brokers model and tool calls.
          </p>
        </Noted>
        <Figure
          n={2}
          caption="Where each part runs."
          label="The host CLI process brokers every model and tool call and allows only allow-listed network egress. It talks over JSON lines to two kinds of sandbox: the core in its own sandbox, and the workers, one sandbox per task."
        >
          <TrustFigure />
        </Figure>
      </>
    ),
  },
  {
    id: "core",
    title: "A core that names no domain",
    body: (
      <>
        <p>
          The core never names a domain, a tool, a language or an answer format. A grep test enforces that. What the
          agent works on comes from swappable evaluator modules. Two ship with the harness: a toy evaluator and a
          codegen evaluator.
        </p>
        <p>
          For models it supports Claude and any OpenAI-compatible backend, including local servers such as Ollama or
          vLLM. An offline demo runs the whole flow on mock models.
        </p>
      </>
    ),
  },
  {
    id: "status",
    title: "Where it stands",
    body: (
      <>
        <p>
          The harness is something I’m building now. The repository is private, so there is no link, and I’m not
          quoting any numbers from it. When there are results I can publish, they will go here with the method that
          produced them.
        </p>
      </>
    ),
  },
];

export const sources: ResearchSource[] = [
  {
    label: "Harness README (private)",
    note: "The repository is not public. These notes restate its design and quote no results.",
  },
];
