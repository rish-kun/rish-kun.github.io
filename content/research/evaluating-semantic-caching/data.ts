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
 */

export const REPO = "https://github.com/rish-kun/semantic-cache";
export const EVIDENCE = `${REPO}/blob/main/reports/resume-evidence/model_evaluation_summary.json`;

/**
 * DATASET, counted by `role`. 25 + 25 + 75 + 50 + 15 = 190.
 * Tones are a ramp on the entry's palette, lightest for the seed and
 * deepest for the hard negatives; the unrelated prompts sit outside the
 * clusters, so they get the hatched fill.
 */
export const composition = [
  { value: 25, label: "seeds", tone: "color-mix(in srgb, var(--k1), var(--k2))" },
  { value: 25, label: "exact variants", tone: "var(--k2)" },
  { value: 75, label: "paraphrases", tone: "color-mix(in srgb, var(--k2), var(--k3))" },
  { value: 50, label: "hard negatives", tone: "var(--k3)" },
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
