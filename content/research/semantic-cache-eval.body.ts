/**
 * Every number here comes from the public README of rish-kun/semantic-cache
 * (sections "The eval harness", "Embedding-model evidence" and "Vector search
 * performance"). If the README changes, change this file with it.
 */
import type { ResearchBody } from "./types";

const README = "https://github.com/rish-kun/semantic-cache";

export const body: ResearchBody = {
  blocks: [
    { kind: "h2", id: "question", title: "The question" },
    {
      kind: "p",
      text: "A semantic cache sits in front of an LLM API and tries to answer without calling it. Mine checks for an exact match first, then runs a nearest-neighbour search over prompt embeddings. On a miss it calls the model and indexes the result.",
    },
    {
      kind: "p",
      text: "The exact-match half can only return the answer to the same prompt. The semantic half is a bet that two prompts whose embeddings are close want the same answer, and when that bet is wrong the cache serves the answer to a different question.",
    },
    {
      kind: "p",
      text: "So before quoting a hit rate I gave the semantic path a gate to clear on prompts its threshold had not been tuned on: zero false hits, and at least 20% paraphrase recall.[^1]",
    },

    { kind: "h2", id: "dataset", title: "The dataset" },
    {
      kind: "p",
      text: "The dataset is 190 labelled prompts across 25 clusters. Every cluster has the same seven parts: a seed, a whitespace and case variant that must produce an exact hit, three paraphrases that should produce semantic hits, and two hard negatives. Fifteen unrelated prompts make up the rest.",
    },
    {
      kind: "figure",
      figure: "cluster",
      caption: "One cluster. Twenty-five of these make 175 prompts; 15 unrelated prompts bring the set to 190.",
    },
    {
      kind: "p",
      text: "A hard negative shares the seed’s vocabulary but needs a different answer: `sort a list in Python` against `sort a list in C++`. Two per cluster makes 50, and they are the point of the dataset.[^2]",
    },

    { kind: "h2", id: "replay", title: "Record once, replay offline" },
    {
      kind: "p",
      text: "Recording captures every prompt’s embedding and LLM response up front, so the fixtures are valid at any threshold. Replay is offline and deterministic, and takes seconds.",
    },
    {
      kind: "code",
      code: "# Record each local Ollama model once, with its documented task prefix.\n$ python3 tests/evaluate_models.py --force-record\n\n# Reproduce the reports offline from the recorded fixtures.\n$ python3 tests/evaluate_models.py",
      caption: "The model comparison is two commands. The second one replays the recorded fixtures.",
    },
    {
      kind: "p",
      text: "Embedding fixtures are stored per model. LLM responses are stored once and shared, since they do not depend on the embedder. Hit or miss depends only on embeddings, so the accuracy numbers stay valid even with the LLM stubbed out.[^3]",
    },

    { kind: "h2", id: "calibration", title: "Calibrate, then freeze" },
    {
      kind: "p",
      text: "I compared three local embedding models, `embeddinggemma`, `qwen3-embedding:0.6b` and `nomic-embed-text`, each with its task-specific semantic-similarity or clustering prefix.",
    },
    {
      kind: "p",
      text: "The script deterministically assigns 15 clusters to calibration and 10 to held-out evaluation. For each model the threshold is the one that maximizes paraphrase recall on the calibration clusters subject to zero calibration false hits. It is then frozen before the held-out replay.",
    },
    {
      kind: "figure",
      figure: "split",
      caption: "The split is by cluster, so no held-out topic takes part in choosing a threshold.",
    },

    { kind: "h2", id: "results", title: "Results" },
    {
      kind: "table",
      wide: true,
      caption:
        "Current held-out results, from the repository README. Ten held-out clusters, thresholds frozen from calibration. The gate is zero false hits and recall of at least 0.200.",
      columns: [
        { label: "Model", mono: true },
        { label: "Threshold", align: "right", mono: true },
        { label: "Precision", align: "right", mono: true },
        { label: "Recall", align: "right", mono: true },
        { label: "False hits", align: "right", mono: true },
        { label: "Embed median / p95", align: "right", mono: true },
      ],
      rows: [
        ["embeddinggemma", "0.95", "0.800", "0.133", "1", "89.7 / 102.5 ms"],
        ["qwen3-embedding:0.6b", "0.99", "1.000", "0.000", "0", "90.7 / 100.7 ms"],
        ["nomic-embed-text", "0.99", "1.000", "0.033", "0", "27.5 / 33.9 ms"],
      ],
      mark: [
        [0, 3],
        [0, 4],
        [1, 3],
        [2, 3],
      ],
    },
    { kind: "quote", text: "None of the three clears the gate." },
    {
      kind: "p",
      text: "`embeddinggemma` served one false hit on the held-out clusters and reached 0.133 recall. The other two served none, with recall of 0.000 and 0.033. Every model misses the gate on recall, and one misses it on false hits too.",
    },
    {
      kind: "p",
      text: "This is why I do not claim a semantic hit rate, tokens saved or spend reduction for this project.[^4]",
    },

    { kind: "h2", id: "scan", title: "The scan is not the bottleneck" },
    {
      kind: "p",
      text: "The numbers above measure the pipeline. Separately, I measured the search itself with no provider involved. `FlatVectorStore` holds every embedding in one contiguous row-major block, and a scan walks that block in a straight line.",
    },
    {
      kind: "figure",
      figure: "scan",
      wide: true,
      caption:
        "A full nearest-neighbour scan, scalar against the NEON kernel, same store and query. Median CPU time in microseconds; bars to scale.",
    },
    {
      kind: "p",
      text: "Scanning 100,000 768-dimensional vectors takes about 11 ms.[^5] Against the 90–100 ms median embedding latency of the two larger models, search is not the bottleneck at this scale. That is my argument for keeping the flat store instead of an approximate index.",
    },
    { kind: "h3", title: "Why the layout is contiguous" },
    {
      kind: "p",
      text: "The store first held one heap allocation per vector. Moving to a single shared block, with the same kernel and the same data, changed throughput like this:",
    },
    {
      kind: "table",
      caption: "SIMD scan throughput before and after the layout change.",
      columns: [
        { label: "Store × dim", mono: true },
        { label: "One alloc per vector", align: "right", mono: true },
        { label: "Contiguous", align: "right", mono: true },
        { label: "Change", align: "right", mono: true },
      ],
      rows: [
        ["1,000 × 768", "25.7 GiB/s", "26.4 GiB/s", "+2.8%"],
        ["10,000 × 768", "22.5 GiB/s", "26.4 GiB/s", "+17.1%"],
        ["50,000 × 768", "25.8 GiB/s", "26.3 GiB/s", "+1.9%"],
        ["100,000 × 768", "22.1 GiB/s", "26.3 GiB/s", "+18.9%"],
      ],
    },
    {
      kind: "p",
      text: "The mean gain is 10.2%, but the consistency matters more. The old layout ran at 25.7 GiB/s with 1,000 vectors and 22.1 with 100,000. The contiguous block holds 26.3 to 26.4 GiB/s at every size, and the mean SIMD-over-scalar speedup rose from 2.61× to 2.85×.[^6]",
    },
    {
      kind: "p",
      text: "The scalar path moved by −1.1% on average, inside noise. That is the expected control: the scalar kernel is compute-bound, so layout should not help it.",
    },

    { kind: "h2", id: "limits", title: "Limits" },
    {
      kind: "list",
      ruled: true,
      items: [
        "Three embedding models, all local. The result says nothing about other models.",
        "Ten held-out clusters is a small test set, so each figure in Table 1 rests on a small count.",
        "The benchmark ran on one Apple Silicon machine with the NEON kernel. The AVX2 kernel is not measured here.",
        "These are working notes. Table 1 copies the README’s current results and will change when it does.",
      ],
    },
  ],

  notes: [
    {
      text: "The README calls this the resume gate, because it decides what my résumé may claim about the project.",
      source: { label: "Embedding-model evidence", href: `${README}#embedding-model-evidence` },
    },
    {
      text: "Without hard negatives, a threshold sweep recommends a threshold that serves wrong answers.",
      source: { label: "The eval harness", href: `${README}#the-eval-harness` },
    },
    {
      text: "The REPL and the eval harness drive the same `SemanticCache` class, so the measured path is the shipped path.",
      source: { label: "Measurement", href: `${README}#measurement` },
    },
    {
      text: "Raw calibration, held-out, split and fixture metadata are in `reports/resume-evidence/` in the repository.",
      source: { label: "rish-kun/semantic-cache", href: README },
    },
    {
      text: "10,943 µs with NEON against 32,714 µs scalar, 2.99×. Apple Silicon MacBook Air, Apple Clang 21, Release build, 10 repetitions per cell.",
      source: { label: "SIMD vs scalar", href: `${README}#simd-vs-scalar` },
    },
    {
      text: "The README gives 26.1 GiB/s for 100,000 × 768 in the kernel comparison and 26.3 in the layout comparison. I have kept each figure as published.",
      source: { label: "Why the layout is contiguous", href: `${README}#why-the-layout-is-contiguous` },
    },
  ],

  sources: [
    "[rish-kun/semantic-cache](https://github.com/rish-kun/semantic-cache), README: “The eval harness”, “Embedding-model evidence” and “Vector search performance”.",
    "Dataset: `tests/data/dataset.jsonl`. Model comparison: `tests/evaluate_models.py`.",
    "Benchmark variance and host metadata: `reports/resume-evidence/vector_scan_summary.json`.",
  ],
};
