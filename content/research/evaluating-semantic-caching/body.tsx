import type { ReactNode } from "react";
import { Fact, Mark, Note, Table, TextLink } from "@/components/ui";
import { Caption, Cite, Code, Figure, NoteRef, entryKit, type Source } from "@/components/research";
import { projectHref } from "@/content/projects";
import type { EntryCard, EntryProperty } from "../bodies";
import meta from "./meta";
import { EVIDENCE, REPO, at, exampleCluster, heldOut, split } from "./data";
import {
  BarExhibit,
  DatasetExhibit,
  EvidenceExhibit,
  HostExhibit,
  ModelsExhibit,
  ReplExhibit,
  ResultsExhibit,
  RuleExhibit,
  ScanExhibit,
  SweepExhibit,
} from "./exhibits";

/*
 * Every number below is in the public repository: the README, or the
 * reports under reports/resume-evidence/ that the README points to. The
 * exhibits read them from ./data.ts. No dates beyond the year, because the
 * entry itself has no sourced publication date.
 *
 * One row per section. A marked number points at its line in the exhibit
 * beside it (the ids are listed in ./exhibits.tsx).
 */

const REPORT = "semantic-cache · reports/resume-evidence/model_evaluation_summary.json";

export const properties: EntryProperty[] = [
  { label: "Project", value: <TextLink href={projectHref("semantic-cache")}>semantic-cache</TextLink> },
  { label: "Dataset", value: "190 prompts, 25 clusters" },
  { label: "Models", value: "3 local embedding models" },
  { label: "Raw evidence", value: <TextLink href={EVIDENCE}>In the repo</TextLink> },
];

export const card: EntryCard = {
  source: (
    <>
      <TextLink href={`${REPO}#readme`}>semantic-cache · README.md</TextLink> and the reports it points to.
    </>
  ),
};

/** Sections worth a link beside the abstract. */
export const jump = ["results", "reproduce"];

export const notes: ReactNode[] = [
  <>
    A false hit is a semantic hit on a prompt that needed a different answer. The reports count them as{" "}
    <code>false_semantic_hits</code>.
  </>,
  <>
    The model comparison records with <code>--stub-llm</code>, which fakes the LLM. Hit and miss classification depends
    only on embeddings, so accuracy and the sweep stay valid; token savings and LLM latency report zero.
  </>,
  <>
    <code>select_threshold</code> in <code>tests/evaluate_models.py</code> keeps the thresholds with zero calibration
    false hits, picks the one that recovers the most paraphrases, and breaks ties toward the higher threshold. If no
    threshold is clean it returns 1.0.
  </>,
  <>
    The README reports the mean gain as +10.2% and adds that the mean undersells it: the old layout fell from 25.7 GiB/s
    at 1,000 vectors to 22.1 at 100,000, while the contiguous block stays between 26.3 and 26.4.
  </>,
];
const N = ({ n }: { n: number }) => <NoteRef n={n}>{notes[n - 1]}</NoteRef>;

export const sources: Source[] = [
  {
    title: "semantic-cache · README.md",
    href: `${REPO}#readme`,
    detail:
      "“The eval harness”, “Embedding-model evidence” and “Vector search performance”: the dataset, the method, the held-out table and both benchmark tables.",
  },
  {
    title: "reports/resume-evidence/model_evaluation_summary.json",
    href: at.report,
    detail:
      "Generated 2026-07-31 at commit e822743. The cluster split, each model’s input prefix, the calibration sweep, and held-out counts by prompt role.",
  },
  {
    title: "reports/resume-evidence/vector_scan_summary.md",
    href: at.scanSummary,
    detail: "Host, compiler and benchmark command for the scan numbers, and the note that AVX2 is not measured.",
  },
  {
    title: "tests/data/dataset.jsonl",
    href: `${REPO}/blob/main/tests/data/dataset.jsonl`,
    detail: "The 190 prompts. Table 1 is one cluster from it, unedited.",
  },
  {
    title: "tests/evaluate_models.py",
    href: `${REPO}/blob/main/tests/evaluate_models.py`,
    detail: "The split and the threshold selection rule.",
  },
];

const { Row, S } = entryKit(meta);

export default function Body() {
  return (
    <>
      <Row
        id="question"
        paneLabel="the cache answering twice, and the bar"
        pane={
          <>
            <ReplExhibit />
            <BarExhibit />
          </>
        }
      >
        <p>
          <TextLink href={projectHref("semantic-cache")}>semantic-cache</TextLink> sits in front of an LLM API. It tries
          an <Mark to="rq-hit">exact-match lookup</Mark> first, then a nearest-neighbour search over prompt embeddings.{" "}
          <Mark to="rq-miss">On a miss</Mark> it calls the LLM and indexes the result.
          <Cite n={1} /> The exact path is easy to trust. The semantic path rests on one number, the similarity
          threshold, and a threshold that is slightly too generous answers a different question from the one that was
          asked.
        </p>
        <p>
          So the question I’m testing is narrow. Is there a threshold at which a local embedding model serves{" "}
          <strong>no wrong answers</strong> and still recognises a useful share of real paraphrases?
          <N n={1} />
        </p>
        <p>
          The bar is <Mark to="rq-false">zero held-out false hits</Mark> and at least <Mark to="rq-recall">20%</Mark>{" "}
          paraphrase recall. A model that clears it would let me quote a semantic hit rate. A model that doesn’t means
          I quote none.
        </p>
      </Row>

      <Row id="dataset" paneLabel="what the 190 prompts are" pane={<DatasetExhibit />}>
        <p>
          <code>tests/data/dataset.jsonl</code> holds <Mark to="ds-total">190</Mark> labelled prompts across 25
          clusters. Each cluster has a seed, a whitespace and case variant that must produce an exact hit, three
          paraphrases that should produce semantic hits, and two hard negatives. Fifteen unrelated prompts sit outside
          the clusters.
        </p>
        <Caption n={1}>
          Composition of the 190 prompts. <Mark to="ds-neg">A little over a quarter</Mark> of the set is there only to
          catch a threshold that is too loose.
        </Caption>
        <p>
          A hard negative shares the seed’s vocabulary but needs a different answer. Here is one whole cluster, as it is
          in the file:
        </p>
        <Figure
          kind="Table"
          n={1}
          caption={
            <>
              The <code>py-sort-list</code> cluster. The seed is a miss because the cache is empty when it arrives; the
              two hard negatives must stay misses after it.
            </>
          }
        >
          <Table stack label="One cluster from the dataset">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Prompt</th>
                <th scope="col" className="r">
                  Expected
                </th>
              </tr>
            </thead>
            <tbody>
              {exampleCluster.map((row) => (
                <tr key={row.prompt}>
                  <th scope="row">{row.role}</th>
                  <td>{row.prompt}</td>
                  <td className="r">{row.expect}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Figure>
        <Note title="Why the hard negatives matter">
          Without them, a threshold sweep happily recommends a threshold that serves wrong answers. Paraphrases alone can
          only tell you a threshold is too strict.
        </Note>
      </Row>

      <Row id="method" paneLabel="the three models" pane={<ModelsExhibit />}>
        <p>
          The harness records once and replays offline. Recording captures every prompt’s embedding and LLM response up
          front, so the fixtures are valid at any threshold. Replay is deterministic and takes seconds. The REPL and the
          eval harness drive the same <code>SemanticCache</code> class, so the measured path is the shipped path.
          <Cite n={1} />
        </p>
        <p>
          I’m comparing three local models served by Ollama: <code>embeddinggemma</code>,{" "}
          <code>qwen3-embedding:0.6b</code> and <code>nomic-embed-text</code>. Each one gets its task-specific
          semantic-similarity or clustering prefix, and the prefix is stored in the fixture so a report traces back to the
          exact input format that produced it.
          <N n={2} />
        </p>
      </Row>

      <Row paneLabel="how a threshold is chosen" pane={<RuleExhibit />}>
        <p>The split is what keeps the threshold honest:</p>
        <ol>
          <li>
            The 25 clusters are assigned deterministically: 15 to calibration and 10 to held-out evaluation. That is{" "}
            <Fact source={`${REPORT}, “split”`}>{split.calibration.prompts}</Fact> prompts on one side and{" "}
            {split.heldOut.prompts} on the other, with the unrelated prompts divided {split.calibration.unrelated} and{" "}
            {split.heldOut.unrelated}.
          </li>
          <li>
            For each model, the threshold is the one that <Mark to="mt-key">maximizes calibration paraphrase recall</Mark>{" "}
            subject to <Mark to="mt-safe">zero calibration false hits</Mark>.
          </li>
          <li>That threshold is frozen, and only then is the held-out split replayed.</li>
        </ol>
        <p>
          Whole clusters go to one side or the other, so a held-out paraphrase never has its own seed or its hard
          negatives in calibration.
        </p>
      </Row>

      <Row id="results" paneLabel="the held-out results" pane={<ResultsExhibit />}>
        <p>
          <strong>
            None of the three models clears <Mark to="ev-bar">the bar</Mark>.
          </strong>{" "}
          The model that comes closest is also the one that served a wrong answer.
        </p>
        <Caption kind="Table" n={2}>
          Held-out results on 10 clusters, with thresholds frozen from calibration. A marked value is the one that fails
          the bar in that row.
        </Caption>
        <p>
          In counts, the held-out split has{" "}
          <Fact source={`${REPORT}, “heldout.accuracy_by_role”`}>{split.heldOut.paraphrases}</Fact> paraphrases and{" "}
          {split.heldOut.hardNegatives} hard negatives. <code>embeddinggemma</code> recovered{" "}
          <Mark to="ev-p0">{heldOut[0].paraphrases} of the paraphrases</Mark> and served one hard negative.{" "}
          <code>nomic-embed-text</code> recovered <Mark to="ev-p2">{heldOut[2].paraphrases}</Mark> and{" "}
          <code>qwen3-embedding:0.6b</code> recovered <Mark to="ev-p1">none</Mark>; both rejected every hard negative.
          All three got every exact variant right and none hit on an unrelated prompt.
          <Cite n={2} />
        </p>
        <Note title="What I don’t claim">
          Because of this result, my resume and this site don’t quote a semantic hit rate, tokens saved, or spend
          reduction for semantic-cache.
        </Note>
      </Row>

      <Row id="sweep" paneLabel="the calibration sweep, by model" pane={<SweepExhibit />}>
        <p>
          The calibration sweep shows why. It replays the calibration split at every threshold from 0.70 to 0.99 and
          counts two things: how many of the {split.calibration.paraphrases} paraphrases are recovered, and how many false
          hits are served.
        </p>
        <Caption n={2}>
          Calibration sweep for each model. The solid line has to stay high while the dashed line reaches zero. For all
          three models the dashed line reaches zero only after the solid one has almost reached it too.
        </Caption>
        <p>
          At a threshold of 0.85, the three models recover <Mark to="sw-85-0">20</Mark>, <Mark to="sw-85-1">23</Mark> and{" "}
          <Mark to="sw-85-2">33</Mark> of the 45 paraphrases, which looks like a working cache. They also serve 18, 8 and
          28 false hits. Raising the threshold removes both. The first threshold with no false hits is{" "}
          <Mark to="sw-clean-0">0.94</Mark> for <code>embeddinggemma</code>, with 2 paraphrases left;{" "}
          <Mark to="sw-clean-1">0.95</Mark> for <code>qwen3-embedding:0.6b</code>, with none left; and{" "}
          <Mark to="sw-clean-2">0.97</Mark> for <code>nomic-embed-text</code>, with none left.
        </p>
        <p>
          That is how two of the frozen thresholds end up at <Mark to="sw-frozen-1">0.99</Mark>: once nothing is
          recovered at any clean threshold, the rule <Mark to="mt-key">breaks the tie toward the strictest one</Mark>.
          <N n={3} /> For these models and these prompts, the similarity score does not separate a paraphrase from a hard
          negative. By the time the last wrong answer drops out, nearly every right one has gone with it.
        </p>
      </Row>

      <Row id="scan" paneLabel="the scan benchmarks" pane={<ScanExhibit />}>
        <p>
          The eval measures the pipeline. Separately, I benchmark the nearest-neighbour scan with no provider involved.{" "}
          <code>FlatVectorStore</code> holds every embedding in a single contiguous row-major block, and a scan walks that
          block in a straight line with a SIMD dot-product kernel.
          <Cite n={1} />
        </p>
        <Caption kind="Table" n={3}>
          SIMD against scalar on the identical store and query. Median CPU time over 10 repetitions per cell, 0.5-second
          minimum run time. Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel.
        </Caption>
        <p>
          Scanning 100,000 768-d vectors takes <Mark to="sn-scan">about 11 ms</Mark> (10,943 µs):{" "}
          <Mark to="sn-speedup">2.99×</Mark> faster than the scalar kernel, at <Mark to="sn-throughput">26.1 GiB/s</Mark>.
          Against the <Mark to="ev-embed">90–100 ms</Mark> median embedding latency of the two larger models in Table 2,
          search is not the bottleneck at this scale. That is my argument for keeping the flat store instead of reaching
          for an approximate index.
        </p>
        <p>
          The layout is part of that number. The store originally held one heap allocation per vector. Moving to one
          shared block, with the same kernel and the same data:
        </p>
        <Caption kind="Table" n={4}>
          SIMD throughput before and after the layout change. The scalar path did not move (−1.1% on average, inside
          noise), which is the expected control: that kernel is compute-bound.
        </Caption>
        <p>
          The gain is uneven, and the consistency is the actual result: the old layout{" "}
          <Mark to="ly-last">lost throughput as the store grew</Mark>, and the contiguous block does not.
          <N n={4} />
        </p>
      </Row>

      <Row id="limits" paneLabel="where the benchmark ran" pane={<HostExhibit />}>
        <ul>
          <li>
            Three local models, each run with one prefix. I have not tested hosted embedding models, so this result says
            nothing about them.
          </li>
          <li>
            One dataset of 190 prompts. The held-out split has {split.heldOut.paraphrases} paraphrases, so recall moves in
            steps of one prompt, about 3.3 points.
          </li>
          <li>
            One global threshold per model. The eval answers whether a single cutoff is safe, and nothing else about how
            a hit could be decided.
          </li>
          <li>
            The benchmarks come from one machine and measure the NEON kernel. The AVX2 kernel is{" "}
            <Mark to="lm-avx">implemented but not measured here</Mark>.
            <Cite n={3} />
          </li>
          <li>
            The README calls these the current held-out results. The study is in progress, and the numbers here follow the
            repository.
          </li>
        </ul>
      </Row>

      <Row id="reproduce" paneLabel="the evidence in the repository" pane={<EvidenceExhibit />}>
        <p>
          The fixtures are in the repository, so the reports reproduce offline. Recording again needs the three models
          pulled in Ollama.
        </p>
        <Code label="shell" shell>{`
# Build the eval harness.
$ cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
$ cmake --build build

# Reproduce the reports offline from the recorded fixtures.
$ python3 tests/evaluate_models.py

# Or record each local Ollama model again first, with its documented task prefix.
$ python3 tests/evaluate_models.py --force-record
`}</Code>
        <p>The scan benchmarks need a Release build:</p>
        <Code label="shell" shell>{`
$ cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release
$ cmake --build build-release
$ ./build-release/bench_dot_product     # the kernel in isolation
$ ./build-release/bench_vector_scan     # a full nearest-neighbour scan
`}</Code>
        <p>
          Raw calibration, held-out, split and fixture metadata are under{" "}
          <TextLink href={EVIDENCE}>reports/resume-evidence/</TextLink>, next to{" "}
          <Mark to="rp-raw">Google Benchmark’s unmodified output</Mark> for the scan.
        </p>
      </Row>
    </>
  );
}
