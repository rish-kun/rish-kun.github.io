import type { ReactNode } from "react";
import { Fact, Note, Table, TextLink } from "@/components/ui";
import {
  Article,
  Checks,
  Cite,
  Code,
  DataDetails,
  Figure,
  GateBars,
  NoteRef,
  Notes,
  Panel,
  Sources,
  StackBar,
  SweepCharts,
  sectionHeadings,
  type Source,
} from "@/components/research";
import { projectHref } from "@/content/projects";
import type { EntryProperty } from "../bodies";
import meta from "./meta";
import { EVIDENCE, REPO, composition, exampleCluster, heldOut, layout, scan, split, sweep, sweepSample } from "./data";

/*
 * Every number below is in the public repository: the README, or the
 * reports under reports/resume-evidence/ that the README points to. The
 * figures read them from ./data.ts. No dates beyond the year, because the
 * entry itself has no sourced publication date.
 */

const README = "semantic-cache · README.md";
const REPORT = "semantic-cache · reports/resume-evidence/model_evaluation_summary.json";

export const properties: EntryProperty[] = [
  { label: "Project", value: <TextLink href={projectHref("semantic-cache")}>semantic-cache</TextLink> },
  { label: "Dataset", value: "190 prompts, 25 clusters" },
  { label: "Models", value: "3 local embedding models" },
  { label: "Raw evidence", value: <TextLink href={EVIDENCE}>In the repo</TextLink> },
];

/** Linked under the abstract, so a reader can go straight to the result or to the commands. */
export const jump = ["results", "reproduce"];

/** The bar every model is held to: at least this recall, and no false hits, on the held-out split. */
const RECALL_BAR = 0.2;
const clears = (m: (typeof heldOut)[number]) => Number(m.recall) >= RECALL_BAR && m.falseHits === 0;

/**
 * The held-out result as a checks block under the abstract. It is drawn from
 * the same rows as Table 2 (./data.ts), and the count in its heading is
 * computed from them.
 */
export function Lead() {
  return (
    <Checks
      label="Held-out result"
      summary={
        <>
          <Fact source={`${README}, “Embedding-model evidence”`}>
            {heldOut.filter(clears).length} of {heldOut.length}
          </Fact>{" "}
          models clear the bar
        </>
      }
      bar="The bar is zero held-out false hits and at least 20% paraphrase recall."
      rows={heldOut.map((m) => ({
        name: m.model,
        values: [
          { label: "recall", value: m.recall, pass: Number(m.recall) >= RECALL_BAR },
          { label: "false hits", value: String(m.falseHits), pass: m.falseHits === 0 },
          { label: "threshold", value: m.threshold },
        ],
      }))}
    />
  );
}

const notes: ReactNode[] = [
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

const sources: Source[] = [
  {
    title: "semantic-cache · README.md",
    href: `${REPO}#readme`,
    detail:
      "“The eval harness”, “Embedding-model evidence” and “Vector search performance”: the dataset, the method, the held-out table and both benchmark tables.",
  },
  {
    title: "reports/resume-evidence/model_evaluation_summary.json",
    href: EVIDENCE,
    detail:
      "Generated 2026-07-31 at commit e822743. The cluster split, each model’s input prefix, the calibration sweep, and held-out counts by prompt role.",
  },
  {
    title: "reports/resume-evidence/vector_scan_summary.md",
    href: EVIDENCE,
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

const S = sectionHeadings(meta);

const pct = (recall: string) => `${(Number(recall) * 100).toFixed(1)}%`;

export default function Body() {
  return (
    <Article>
      <S id="question" />
      <p>
        <TextLink href={projectHref("semantic-cache")}>semantic-cache</TextLink> sits in front of an LLM API. It tries
        an exact-match lookup first, then a nearest-neighbour search over prompt embeddings. On a miss it calls the LLM
        and indexes the result.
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
        The bar is{" "}
zero held-out false hits and at least{" "}
        <Fact source={`${README}, “Embedding-model evidence”`}>20%</Fact> paraphrase recall. A model that clears it would let me quote a semantic hit rate. A model that doesn’t means I quote none.
      </p>

      <S id="dataset" />
      <p>
        <code>tests/data/dataset.jsonl</code> holds{" "}
        <Fact source={`${README}, “The eval harness”`}>190</Fact> labelled prompts across 25 clusters. Each cluster has
        a seed, a whitespace and case variant that must produce an exact hit, three paraphrases that should produce
        semantic hits, and two hard negatives. Fifteen unrelated prompts sit outside the clusters.
      </p>
      <Figure
        n={1}
        caption="Composition of the 190 prompts. A little over a quarter of the set is there only to catch a threshold that is too loose."
      >
        <Panel>
          <StackBar parts={composition} unit="prompts" />
        </Panel>
      </Figure>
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

      <S id="method" />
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
      <p>The split is what keeps the threshold honest:</p>
      <ol>
        <li>
          The 25 clusters are assigned deterministically: 15 to calibration and 10 to held-out evaluation. That is{" "}
          <Fact source={`${REPORT}, “split”`}>{split.calibration.prompts}</Fact> prompts on one side and{" "}
          {split.heldOut.prompts} on the other, with the unrelated prompts divided {split.calibration.unrelated} and {split.heldOut.unrelated}.
        </li>
        <li>
          For each model, the threshold is the one that maximizes calibration paraphrase recall subject to zero
          calibration false hits.
        </li>
        <li>That threshold is frozen, and only then is the held-out split replayed.</li>
      </ol>
      <p>
        Whole clusters go to one side or the other, so a held-out paraphrase never has its own seed or its hard
        negatives in calibration.
      </p>

      <S id="results" />
      <p>
        <strong>None of the three models clears the bar.</strong>
      </p>
      <Figure
        kind="Table"
        n={2}
        caption="Held-out results on 10 clusters, with thresholds frozen from calibration. A marked value is the one that fails the bar in that row."
      >
        <Table label="Held-out results by embedding model">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col" className="r">
                Threshold
              </th>
              <th scope="col" className="r">
                Precision
              </th>
              <th scope="col" className="r">
                Recall
              </th>
              <th scope="col" className="r">
                False hits
              </th>
              <th scope="col" className="r">
                Embed median / p95
              </th>
            </tr>
          </thead>
          <tbody>
            {heldOut.map((m) => (
              <tr key={m.model}>
                <th scope="row">
                  <span className="mono">{m.model}</span>
                </th>
                <td className="r">{m.threshold}</td>
                <td className="r">{m.precision}</td>
                <td className="r">
                  {Number(m.recall) < 0.2 ? (
                    <span className="rs-miss">
                      {m.recall}
                      <span className="sr-only"> (below the bar)</span>
                    </span>
                  ) : (
                    m.recall
                  )}
                </td>
                <td className="r">
                  {m.falseHits > 0 ? (
                    <span className="rs-miss">
                      {m.falseHits}
                      <span className="sr-only"> (fails the bar)</span>
                    </span>
                  ) : (
                    m.falseHits
                  )}
                </td>
                <td className="r">{m.embed}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Figure>
      <p>
        In counts, the held-out split has{" "}
        <Fact source={`${REPORT}, “heldout.accuracy_by_role”`}>{split.heldOut.paraphrases}</Fact> paraphrases and{" "}
        {split.heldOut.hardNegatives} hard negatives. <code>embeddinggemma</code> recovered {heldOut[0].paraphrases} of the paraphrases and served one hard
        negative. <code>nomic-embed-text</code> recovered {heldOut[2].paraphrases} and{" "}
        <code>qwen3-embedding:0.6b</code> recovered none; both rejected every hard negative. All three got every exact
        variant right and none hit on an unrelated prompt.
        <Cite n={2} />
      </p>
      <Figure
        n={2}
        caption={
          <>
            Held-out paraphrase recall against the 20% bar. The model that comes closest is also the one that served a
            wrong answer.
          </>
        }
      >
        <Panel>
          <GateBars
            label="Held-out paraphrase recall"
            rows={heldOut.map((m) => ({
              label: m.model,
              value: Number(m.recall) * 100,
              display: pct(m.recall),
            }))}
            bar={20}
            max={30}
            barLabel="The bar is 20%"
            ticks={[
              { at: 0, label: "0" },
              { at: 10, label: "10%" },
              { at: 20, label: "20% bar" },
              { at: 30, label: "30%" },
            ]}
          />
        </Panel>
      </Figure>
      <Note title="What I don’t claim">
        Because of this result, my resume and this site don’t quote a semantic hit rate, tokens saved, or spend
        reduction for semantic-cache.
      </Note>

      <S id="sweep" />
      <p>
        The calibration sweep shows why. It replays the calibration split at every threshold from 0.70 to 0.99 and
        counts two things: how many of the {split.calibration.paraphrases} paraphrases are recovered, and how many false
        hits are served.
      </p>
      <Figure
        n={3}
        caption={
          <>
            Calibration sweep for each model. The solid line has to stay high while the dashed line reaches zero. In all
            three panels the dashed line reaches zero only after the solid one has almost reached it too.
          </>
        }
      >
        <Panel>
          <SweepCharts
            series={sweep}
            yMax={45}
            yTicks={[0, 15, 30, 45]}
            hitsLabel="Paraphrases recovered, of 45"
            falseLabel="False hits"
          />
        </Panel>
        <DataDetails>
          <Table label="Calibration sweep at selected thresholds: paraphrases recovered of 45, then false hits">
            <thead>
              <tr>
                <th scope="col">Threshold</th>
                {sweep.map((s) => (
                  <th scope="col" className="r" key={s.name}>
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sweepSample.map((t) => (
                <tr key={t}>
                  <th scope="row">
                    <span className="mono">{t.toFixed(2)}</span>
                  </th>
                  {sweep.map((s) => {
                    const p = s.points.find((point) => point.threshold === t)!;
                    return (
                      <td className="r" key={s.name}>
                        {p.hits} / {p.falseHits}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </Table>
        </DataDetails>
      </Figure>
      <p>
        At a threshold of 0.85, the three models recover{" "}
        <Fact source={`${REPORT}, “calibration.sweep”`}>20, 23 and 33</Fact> of the 45 paraphrases, which looks like a
        working cache. They also serve 18, 8 and 28 false hits. Raising the threshold removes both. The first threshold
        with no false hits is 0.94 for <code>embeddinggemma</code>, with 2 paraphrases left; 0.95 for{" "}
        <code>qwen3-embedding:0.6b</code>, with none left; and 0.97 for <code>nomic-embed-text</code>, with none left.
      </p>
      <p>
        That is how two of the frozen thresholds end up at 0.99: once nothing is recovered at any clean threshold, the
        rule breaks the tie toward the strictest one.
        <N n={3} /> For these models and these prompts, the similarity score does not separate a paraphrase from a hard
        negative. By the time the last wrong answer drops out, nearly every right one has gone with it.
      </p>

      <S id="scan" />
      <p>
        The eval measures the pipeline. Separately, I benchmark the nearest-neighbour scan with no provider involved.{" "}
        <code>FlatVectorStore</code> holds every embedding in a single contiguous row-major block, and a scan walks that
        block in a straight line with a SIMD dot-product kernel.
        <Cite n={1} />
      </p>
      <Figure
        kind="Table"
        n={3}
        caption="SIMD against scalar on the identical store and query. Median CPU time over 10 repetitions per cell, 0.5-second minimum run time. Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel."
      >
        <Table label="Vector scan: SIMD against scalar">
          <thead>
            <tr>
              <th scope="col">Store × dimension</th>
              <th scope="col" className="r">
                Scalar
              </th>
              <th scope="col" className="r">
                SIMD
              </th>
              <th scope="col" className="r">
                Speedup
              </th>
              <th scope="col" className="r">
                SIMD throughput
              </th>
            </tr>
          </thead>
          <tbody>
            {scan.map((r) => (
              <tr key={r.store}>
                <th scope="row">
                  <span className="mono">{r.store}</span>
                </th>
                <td className="r">{r.scalar}</td>
                <td className="r">{r.lead ? <span className="rs-best">{r.simd}</span> : r.simd}</td>
                <td className="r">{r.lead ? <span className="rs-best">{r.speedup}</span> : r.speedup}</td>
                <td className="r">{r.throughput}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Figure>
      <p>
        Scanning 100,000 768-d vectors takes{" "}
        <Fact source={`${README}, “SIMD vs scalar”`}>about 11 ms</Fact> (10,943 µs): 2.99× faster than the scalar
        kernel, at 26.1 GiB/s. Against the roughly 90 ms median embedding latency of the two larger models in Table 2, search is not the
        bottleneck at this scale. That is my argument for keeping the flat store instead of reaching for an approximate
        index.
      </p>
      <p>
        The layout is part of that number. The store originally held one heap allocation per vector. Moving to one
        shared block, with the same kernel and the same data:
      </p>
      <Figure
        kind="Table"
        n={4}
        caption="SIMD throughput before and after the layout change. The scalar path did not move (−1.1% on average, inside noise), which is the expected control: that kernel is compute-bound."
      >
        <Table label="Throughput by memory layout">
          <thead>
            <tr>
              <th scope="col">Store × dimension</th>
              <th scope="col" className="r">
                One allocation per vector
              </th>
              <th scope="col" className="r">
                Contiguous
              </th>
              <th scope="col" className="r">
                Change
              </th>
            </tr>
          </thead>
          <tbody>
            {layout.map((r) => (
              <tr key={r.store}>
                <th scope="row">
                  <span className="mono">{r.store}</span>
                </th>
                <td className="r">{r.perVector}</td>
                <td className="r">{r.contiguous}</td>
                <td className="r">{r.gain}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Figure>
      <p>
        The gain is uneven, and the consistency is the actual result: the old layout lost throughput as the store grew,
        and the contiguous block does not.
        <N n={4} />
      </p>

      <S id="limits" />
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
          The benchmarks come from one machine and measure the NEON kernel. The AVX2 kernel is implemented but not
          measured here.
          <Cite n={3} />
        </li>
        <li>
          The README calls these the current held-out results. The study is in progress, and the numbers here follow the
          repository.
        </li>
      </ul>

      <S id="reproduce" />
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
        <TextLink href={EVIDENCE}>reports/resume-evidence/</TextLink>, next to Google Benchmark’s unmodified output for
        the scan.
      </p>

      <Notes items={notes} />
      <Sources items={sources} />
    </Article>
  );
}
