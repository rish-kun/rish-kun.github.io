import type { ReactNode } from "react";
import { Fact, Note, Table, TextLink } from "@/components/ui";
import {
  Article,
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
  { label: "Raw evidence", value: <TextLink href={EVIDENCE}>Model evaluation report</TextLink> },
];

const notes: ReactNode[] = [
  <>
    A false hit is a semantic hit on a prompt that needs a different answer. The reports log them as{" "}
    <code>false_semantic_hits</code>.
  </>,
  <>
    The model comparison runs with <code>--stub-llm</code>, which fakes the LLM. Hit/miss classification depends
    only on embeddings, so accuracy and the sweep remain valid while token savings and LLM latency report zero.
  </>,
  <>
    <code>select_threshold</code> in <code>tests/evaluate_models.py</code> keeps thresholds with zero calibration
    false hits, picks the highest paraphrase recall, and breaks ties toward the stricter threshold. If no
    threshold is clean, it returns 1.0.
  </>,
  <>
    The README reports a +10.2% mean gain and notes that the mean undersells it: per-vector allocations dropped from 25.7 GiB/s
    at 1,000 vectors to 22.1 GiB/s at 100,000, while the contiguous block held 26.3–26.4 GiB/s.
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
    title: "Model evaluation report (model_evaluation_summary.json)",
    href: EVIDENCE,
    detail:
      "Generated 2026-07-31 at commit e822743. The cluster split, each model’s input prefix, the calibration sweep, and held-out counts by prompt role.",
  },
  {
    title: "Scan summary (vector_scan_summary.md)",
    href: `${REPO}/blob/main/reports/resume-evidence/vector_scan_summary.md`,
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
    <Article slug={meta.slug}>
      <S id="question" />
      <p>
        <TextLink href={projectHref("semantic-cache")}>semantic-cache</TextLink> sits in front of an LLM API. It tries
        an exact-match lookup first, then a nearest-neighbour search over prompt embeddings. On a miss it calls the LLM
        and indexes the result.
        <Cite n={1} /> Exact matches are safe. The semantic path rests on a single similarity threshold, and a threshold
        that is slightly too loose serves an answer to the wrong question.
      </p>
      <p>
        The question I’m testing is narrow: is there a threshold where a local embedding model serves{" "}
        <strong>no wrong answers</strong> while still recognising a useful share of real paraphrases?
        <N n={1} />
      </p>
      <p>
        My bar is zero held-out false hits and at least{" "}
        <Fact source={`${README}, “Embedding-model evidence”`}>20%</Fact> paraphrase recall. A model that clears it
        justifies quoting a semantic hit rate; one that misses means I quote none.
      </p>

      <S id="dataset" />
      <p>
        <code>tests/data/dataset.jsonl</code> holds{" "}
        <Fact source={`${README}, “The eval harness”`}>190</Fact> labelled prompts across 25 clusters. Each cluster
        contains a seed, a whitespace and case variant that must exact-hit, three paraphrases that should semantic-hit,
        and two hard negatives. Fifteen unrelated prompts sit outside the clusters.
      </p>
      <Figure
        n={1}
        caption="Composition of the 190 prompts. Just over a quarter exist solely to catch a loose threshold."
      >
        <Panel>
          <StackBar parts={composition} unit="prompts" />
        </Panel>
      </Figure>
      <p>
        A hard negative shares the seed’s vocabulary but needs a different answer. Here is one cluster from the dataset:
      </p>
      <Figure
        kind="Table"
        n={1}
        caption={
          <>
            The <code>py-sort-list</code> cluster. The seed misses because the cache starts empty; both hard negatives
            must remain misses afterward.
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
                <td className="r" data-label="Expected">{row.expect}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Figure>
      <Note title="Why hard negatives matter">
        Without hard negatives, a threshold sweep recommends a cutoff that serves wrong answers. Paraphrases alone only
        show when a threshold is too strict.
      </Note>

      <S id="method" />
      <p>
        The harness records once and replays offline. Recording captures every prompt’s embedding and LLM response up
        front so fixtures work at any threshold. Replay is deterministic and finishes in seconds. Both the REPL and eval
        harness drive the same <code>SemanticCache</code> class, so the measured path is the shipped path.
        <Cite n={1} />
      </p>
      <p>
        I test three local models served by Ollama: <code>embeddinggemma</code>,{" "}
        <code>qwen3-embedding:0.6b</code>, and <code>nomic-embed-text</code>. Each receives its documented
        semantic-similarity or clustering prefix, stored in the fixture so every report traces back to its exact input
        format.
        <N n={2} />
      </p>
      <p>The cluster split keeps threshold selection honest:</p>
      <ol>
        <li>
          The 25 clusters are assigned deterministically: 15 to calibration and 10 to held-out evaluation (
          <Fact source={`${REPORT}, “split”`}>{split.calibration.prompts}</Fact> calibration prompts and{" "}
          {split.heldOut.prompts} held-out prompts, with unrelated prompts split {split.calibration.unrelated} and{" "}
          {split.heldOut.unrelated}).
        </li>
        <li>
          For each model, the selected threshold maximizes calibration paraphrase recall subject to zero calibration
          false hits.
        </li>
        <li>That threshold is frozen before replaying the held-out split.</li>
      </ol>
      <p>
        Whole clusters stay together on one side of the split, so no held-out paraphrase shares a seed or hard negative
        with calibration.
      </p>

      <S id="results" />
      <p>
        <strong>None of the three models clears the bar.</strong>
      </p>
      <Figure
        kind="Table"
        n={2}
        caption="Held-out results on 10 clusters with thresholds frozen from calibration. Highlighted values fail the bar."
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
        In counts, the held-out split contains{" "}
        <Fact source={`${REPORT}, “heldout.accuracy_by_role”`}>{split.heldOut.paraphrases}</Fact> paraphrases and{" "}
        {split.heldOut.hardNegatives} hard negatives. <code>embeddinggemma</code> recovered {heldOut[0].paraphrases}{" "}
        paraphrases and served one hard negative. <code>nomic-embed-text</code> recovered {heldOut[2].paraphrases} and{" "}
        <code>qwen3-embedding:0.6b</code> recovered none; both rejected every hard negative. All three passed every
        exact variant and had zero hits on unrelated prompts.
        <Cite n={2} />
      </p>
      <Figure
        n={2}
        caption={
          <>
            Held-out paraphrase recall against the 20% bar. The highest-recall model also served a false hit.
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
            barLabel="20% bar"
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
        Because of this result, I don’t quote a semantic hit rate, tokens saved, or spend reduction for semantic-cache.
      </Note>

      <S id="sweep" />
      <p>
        The calibration sweep shows why. Replaying the calibration split from 0.70 to 0.99 tracks how many of the{" "}
        {split.calibration.paraphrases} paraphrases are recovered alongside false hits served.
      </p>
      <Figure
        n={3}
        caption={
          <>
            Calibration sweep per model. The solid line must stay high while the dashed line drops to zero. In all
            three panels, false hits reach zero only after recovered paraphrases have nearly vanished.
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
        At threshold 0.85, the three models recover{" "}
        <Fact source={`${REPORT}, “calibration.sweep”`}>20, 23, and 33</Fact> of 45 paraphrases, which looks like a
        working cache, while also serving 18, 8, and 28 false hits. Raising the threshold cuts both. The first clean
        threshold is 0.94 for <code>embeddinggemma</code> (2 paraphrases left), 0.95 for{" "}
        <code>qwen3-embedding:0.6b</code> (0 left), and 0.97 for <code>nomic-embed-text</code> (0 left).
      </p>
      <p>
        That is why two frozen thresholds land at 0.99: when no clean threshold recovers any paraphrase, the selector
        breaks ties toward the strictest cutoff.
        <N n={3} /> For these models and prompts, the similarity score does not cleanly separate paraphrases from hard
        negatives. By the time the last wrong answer drops out, nearly every right one is gone.
      </p>

      <S id="scan" />
      <p>
        Separately from the pipeline eval, I benchmark the nearest-neighbour scan with no provider involved.{" "}
        <code>FlatVectorStore</code> packs every embedding into one contiguous row-major block so a scan walks memory
        sequentially with a SIMD dot-product kernel.
        <Cite n={1} />
      </p>
      <Figure
        kind="Table"
        n={3}
        caption="SIMD vs scalar on the identical store and query. Median CPU time over 10 repetitions per cell, 0.5-second minimum run time. Apple Silicon MacBook Air, Apple Clang 21, Release build, NEON kernel."
      >
        <Table label="Vector scan: SIMD vs scalar">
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
        <Fact source={`${README}, “SIMD vs scalar”`}>about 11 ms</Fact> (10,943 µs): 2.99× faster than scalar, at
        26.1 GiB/s. Against the 90–100 ms median embedding latency of the two larger models in Table 2, search is not
        the bottleneck at this scale. That is why I keep the flat store instead of an approximate index.
      </p>
      <p>
        Memory layout drives part of that result. The store originally used one heap allocation per vector. Moving to a
        single contiguous block, with the same kernel and data:
      </p>
      <Figure
        kind="Table"
        n={4}
        caption="SIMD throughput before and after the layout change. Scalar stayed flat (−1.1% mean, within noise), confirming the expected control: scalar execution is compute-bound."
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
        The key result is consistency: per-vector allocations lost throughput as the store grew, while the contiguous
        block held steady.
        <N n={4} />
      </p>

      <S id="limits" />
      <ul>
        <li>
          Three local models, each tested with one prefix. I have not tested hosted embedding models, so this result
          says nothing about them.
        </li>
        <li>
          One dataset of 190 prompts. With {split.heldOut.paraphrases} held-out paraphrases, recall moves in ~3.3-point
          steps per prompt.
        </li>
        <li>
          One global threshold per model. This eval tests whether a single cutoff is safe, not alternative hit-decision
          methods.
        </li>
        <li>
          Benchmarks come from one machine measuring the NEON kernel. The AVX2 kernel is implemented but not measured
          here.
          <Cite n={3} />
        </li>
      </ul>

      <S id="reproduce" />
      <p>
        Fixtures are committed to the repo, so reports reproduce offline. Re-recording requires the three models pulled
        in Ollama.
      </p>
      <Code label="shell" shell>{`
# Build the eval harness.
$ cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug
$ cmake --build build

# Reproduce the reports offline from the recorded fixtures.
$ python3 tests/evaluate_models.py
`}</Code>
      <p>To record each local Ollama model again first, with its documented task prefix:</p>
      <Code label="shell" shell>{`
$ python3 tests/evaluate_models.py --force-record
`}</Code>
      <p>Scan benchmarks require a Release build:</p>
      <Code label="shell" shell>{`
$ cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release
$ cmake --build build-release
$ ./build-release/bench_dot_product     # the kernel in isolation
$ ./build-release/bench_vector_scan     # a full nearest-neighbour scan
`}</Code>
      <p>
        The calibration sweep, cluster split, and held-out counts live in the{" "}
        <TextLink href={EVIDENCE}>model evaluation report</TextLink>; host, compiler, and benchmark command details live
        in the{" "}
        <TextLink href={`${REPO}/blob/main/reports/resume-evidence/vector_scan_summary.md`}>scan summary</TextLink>.
      </p>

      <Notes items={notes} />
      <Sources items={sources} />
    </Article>
  );
}
