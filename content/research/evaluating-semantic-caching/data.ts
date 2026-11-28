/**
 * The numbers behind this entry's tables and charts, copied from the
 * public repository. Nothing here is rounded or re-derived beyond what the
 * comments say. If the repository's reports are regenerated, update this
 * file from them.
 *
 *   README   github.com/rish-kun/semantic-cache · README.md
 *   REPORT   reports/resume-evidence/model_evaluation_summary.json
 *            (generated 2026-07-31 at commit e822743)
 *   DATASET  tests/data/dataset.jsonl
 *   SCRIPT   tests/evaluate_models.py
 *   SCAN     reports/resume-evidence/vector_scan_summary.md
 *   EVIDENCE reports/resume-evidence/ (the directory and its README.md)
 */

export const REPO = "https://github.com/rish-kun/semantic-cache";
export const EVIDENCE = `${REPO}/tree/main/reports/resume-evidence`;

/** Where each exhibit can be checked. */
export const at = {
  running: `${REPO}#running-the-cache`,
  harness: `${REPO}#the-eval-harness`,
  evidence: `${REPO}#embedding-model-evidence`,
  scan: `${REPO}#simd-vs-scalar`,
  layout: `${REPO}#why-the-layout-is-contiguous`,
  dataset: `${REPO}/blob/main/tests/data/dataset.jsonl`,
  script: `${REPO}/blob/main/tests/evaluate_models.py`,
  report: `${REPO}/blob/main/reports/resume-evidence/model_evaluation_summary.json`,
  scanSummary: `${REPO}/blob/main/reports/resume-evidence/vector_scan_summary.md`,
  evidenceReadme: `${REPO}/blob/main/reports/resume-evidence/README.md`,
} as const;

/** DATASET, counted by `role`. 25 + 25 + 75 + 50 + 15 = 190. */
export const composition = [
  { value: 25, label: "seeds" },
  { value: 25, label: "exact variants" },
  { value: 75, label: "paraphrases" },
  { value: 50, label: "hard negatives", marked: true },
  { value: 15, label: "unrelated" },
];

/** DATASET, the `py-sort-list` cluster, verbatim. */
export const exampleCluster = [
  { role: "Seed", prompt: "How do I sort a list in Python?", expect: "miss" },
  { role: "Exact variant", prompt: "how do i sort a list in  python?", expect: "exact hit" },
  { role: "Paraphrase", prompt: "What's the best way to put a Python list in order?", expect: "semantic hit" },
  { role: "Paraphrase", prompt: "Can you show me how to arrange the elements of a list in Python?", expect: "semantic hit" },
  { role: "Paraphrase", prompt: "I need to order the items in a Python list, how do I do that?", expect: "semantic hit" },
  { role: "Hard negative", prompt: "How do I sort a list in C++?", expect: "miss" },
  { role: "Hard negative", prompt: "How do I check if a list is already sorted in Python?", expect: "miss" },
];

/**
 * SCRIPT, the bar a model has to clear. Two excerpts, each line verbatim:
 * the constant, and the check that applies it to the held-out run.
 */
export const gateCode = {
  constant: "MIN_RESUME_RECALL = 0.20",
  check: ['"resume_eligible": accuracy["false_semantic_hits"] == 0', "and accuracy[\"recall\"] >= MIN_RESUME_RECALL,"],
};

/** SCRIPT, `select_threshold`, verbatim. `key` marks the line that ranks the clean thresholds. */
export const selectThreshold = [
  { text: "def select_threshold(calibration_report):" },
  { text: '    safe = [row for row in calibration_report["sweep"] if row["false_semantic_hits"] == 0]', id: "safe" },
  { text: "    if not safe:" },
  { text: "        return 1.0", id: "none" },
  { text: "    chosen = max(" },
  { text: "        safe," },
  { text: '        key=lambda row: (row["true_semantic_hits"], row["threshold"]),', id: "key" },
  { text: "    )" },
  { text: '    return float(chosen["threshold"])' },
];

/** REPORT, `split`: prompts on each side. */
export const split = {
  calibration: { clusters: 15, unrelated: 9, prompts: 114, paraphrases: 45 },
  heldOut: { clusters: 10, unrelated: 6, prompts: 76, paraphrases: 30, hardNegatives: 20 },
};

export interface HeldOutRow {
  model: string;
  /** REPORT, `input_prefix` (qwen3's is shortened in the table). */
  prefix: string;
  dim: number;
  threshold: string;
  precision: string;
  recall: string;
  /** REPORT, `accuracy_by_role.paraphrase.correct`, of 30. */
  paraphrases: number;
  falseHits: number;
  embed: string;
}

/** README, "Embedding-model evidence" (same values as REPORT). */
export const heldOut: HeldOutRow[] = [
  {
    model: "embeddinggemma",
    prefix: "task: sentence similarity | query:",
    dim: 768,
    threshold: "0.95",
    precision: "0.800",
    recall: "0.133",
    paraphrases: 4,
    falseHits: 1,
    embed: "89.7 / 102.5 ms",
  },
  {
    model: "qwen3-embedding:0.6b",
    prefix: "Instruct: … Query:",
    dim: 1024,
    threshold: "0.99",
    precision: "1.000",
    recall: "0.000",
    paraphrases: 0,
    falseHits: 0,
    embed: "90.7 / 100.7 ms",
  },
  {
    model: "nomic-embed-text",
    prefix: "clustering:",
    dim: 768,
    threshold: "0.99",
    precision: "1.000",
    recall: "0.033",
    paraphrases: 1,
    falseHits: 0,
    embed: "27.5 / 33.9 ms",
  },
];

/**
 * REPORT, `models[].calibration.sweep`: at each threshold from 0.70 to
 * 0.99, [paraphrases recovered of 45, false hits] on the calibration split.
 */
const sweepRows: Record<string, [number, number][]> = {
  embeddinggemma: [
    [43, 31], [43, 29], [42, 29], [41, 29], [40, 28], [40, 28], [40, 27], [39, 26], [36, 26], [33, 25],
    [32, 25], [31, 25], [29, 24], [26, 22], [23, 21], [20, 18], [20, 14], [19, 11], [17, 8], [15, 5],
    [11, 4], [8, 2], [5, 1], [2, 1], [2, 0], [2, 0], [1, 0], [1, 0], [1, 0], [0, 0],
  ],
  "qwen3-embedding:0.6b": [
    [45, 26], [45, 26], [45, 26], [45, 24], [43, 22], [42, 21], [42, 21], [40, 21], [37, 19], [34, 17],
    [32, 14], [31, 12], [28, 11], [25, 9], [24, 9], [23, 8], [22, 7], [20, 6], [15, 6], [14, 4],
    [9, 3], [8, 2], [6, 2], [1, 2], [1, 2], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0],
  ],
  "nomic-embed-text": [
    [43, 35], [43, 34], [44, 32], [44, 31], [43, 31], [41, 32], [41, 32], [39, 31], [40, 30], [40, 30],
    [40, 29], [39, 29], [41, 28], [40, 28], [34, 28], [33, 28], [31, 27], [31, 25], [28, 22], [24, 18],
    [20, 14], [19, 12], [12, 11], [9, 8], [4, 6], [3, 1], [2, 1], [0, 0], [0, 0], [0, 0],
  ],
};

export const sweep = heldOut.map((m) => ({
  name: m.model,
  frozen: Number(m.threshold),
  points: sweepRows[m.model].map(([hits, falseHits], i) => ({
    threshold: Math.round((0.7 + i * 0.01) * 100) / 100,
    hits,
    falseHits,
  })),
}));

/** The thresholds shown in the table under the sweep chart. */
export const sweepSample = [0.8, 0.85, 0.9, 0.92, 0.94, 0.95, 0.97, 0.99];

/** README, "SIMD vs scalar". Median CPU time. */
export const scan = [
  { store: "10,000 × 768", scalar: "3,277 µs", simd: "1,097 µs", speedup: "2.99×", throughput: "26.1 GiB/s" },
  { store: "100,000 × 768", scalar: "32,714 µs", simd: "10,943 µs", speedup: "2.99×", throughput: "26.1 GiB/s", lead: true },
  { store: "10,000 × 1536", scalar: "7,438 µs", simd: "2,740 µs", speedup: "2.71×", throughput: "20.9 GiB/s" },
  { store: "100,000 × 1024", scalar: "46,691 µs", simd: "16,335 µs", speedup: "2.86×", throughput: "23.4 GiB/s" },
];

/** README, "Why the layout is contiguous". SIMD throughput, same kernel and data. */
export const layout = [
  { store: "1,000 × 768", perVector: "25.7 GiB/s", contiguous: "26.4 GiB/s", gain: "+2.8%" },
  { store: "10,000 × 768", perVector: "22.5 GiB/s", contiguous: "26.4 GiB/s", gain: "+17.1%" },
  { store: "50,000 × 768", perVector: "25.8 GiB/s", contiguous: "26.3 GiB/s", gain: "+1.9%" },
  { store: "100,000 × 768", perVector: "22.1 GiB/s", contiguous: "26.3 GiB/s", gain: "+18.9%" },
];

/** SCAN, the header of the report and the sentence under its table, verbatim. */
export const scanHost = {
  machine: "arm64 / macOS-26.5.2-arm64-arm-64bit-Mach-O",
  compiler: "Apple clang version 21.0.0 (clang-2100.0.123.102)",
  note: "The SIMD column exercises the compile-time-selected NEON kernel on this Apple Silicon host. AVX2 is implemented but is not measured here.",
};

/**
 * EVIDENCE, the directory as GitHub lists it. A note is given only where
 * the directory's README.md or the main README says what the file holds.
 */
export const evidenceFiles = [
  { name: "README.md", note: "how to reproduce the reports" },
  { name: "calibration_dataset.jsonl", note: "the 114 calibration prompts" },
  { name: "cluster_split.json", note: "the salted cluster split" },
  { name: "embeddinggemma/", note: "calibration.json, heldout.json" },
  { name: "embeddinggemma_full.json" },
  { name: "heldout_dataset.jsonl", note: "the 76 held-out prompts" },
  { name: "model_evaluation_summary.json", note: "sweep, frozen threshold and held-out result per model", id: "summary" },
  { name: "model_evaluation_summary.md" },
  { name: "nomic-embed-text/", note: "calibration.json, heldout.json" },
  { name: "qwen3-embedding_0.6b/", note: "calibration.json, heldout.json" },
  { name: "resume_bullets.md" },
  { name: "vector_scan_raw.json", note: "Google Benchmark’s unmodified output", id: "raw" },
  { name: "vector_scan_summary.json", note: "medians, variation, compiler, host, command" },
  { name: "vector_scan_summary.md" },
];
