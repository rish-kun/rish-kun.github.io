/**
 * Artefacts shown in the pane that are not already in another content file.
 * Everything here is copied from a public source, named in the comment
 * above it. Nothing is invented, rounded or re-derived. If a source
 * changes, update this file from it.
 *
 *   OPENAPI  github.com/rish-kun/claude-tracker · api/openapi.yaml (cctrack API 0.1.0)
 *   SETUP    github.com/rish-kun/claude-tracker · docs/setup.md
 *   README   github.com/rish-kun/semantic-cache · README.md
 *
 * Numbers that already live elsewhere are imported from there instead:
 * the scan and held-out tables from content/research/evaluating-semantic-
 * caching/data.ts, metrics from content/projects.ts, role numbers from
 * content/experience.ts, commits from timeline.json.
 */

const TRACKER = "https://github.com/rish-kun/claude-tracker";
const CACHE = "https://github.com/rish-kun/semantic-cache";

/** Where each exhibit can be checked. */
export const sources = {
  openapi: `${TRACKER}/blob/main/api/openapi.yaml`,
  collected: `${TRACKER}/blob/main/docs/setup.md#what-is-collected`,
  cacheRunning: `${CACHE}#running-the-cache`,
  cacheScan: `${CACHE}#simd-vs-scalar`,
  cacheEvidence: `${CACHE}#embedding-model-evidence`,
  timeline: "https://github.com/rish-kun/rish-kun/blob/main/timeline.json",
} as const;

export interface SchemaField {
  name: string;
  type: string;
  required?: boolean;
}

/**
 * OPENAPI. `POST /ingest` under `servers: - url: /api`. Field names, types
 * and `required` lists are those of the IngestSession and IngestEntry
 * schemas, in file order. The two response bodies are IngestResponse (200)
 * and CliOutdated (426).
 */
export const ingest = {
  method: "POST" as const,
  path: "/api/ingest",
  session: [
    { name: "session_id", type: "string", required: true },
    { name: "cwd", type: "string" },
    { name: "git_branch", type: "string" },
    { name: "title", type: "string" },
    { name: "started_at", type: "date-time", required: true },
    { name: "ended_at", type: "date-time", required: true },
  ] satisfies SchemaField[],
  entry: [
    { name: "session_id", type: "string", required: true },
    { name: "account_uuid", type: "string", required: true },
    { name: "message_id", type: "string", required: true },
    { name: "request_id", type: "string" },
    { name: "model", type: "string", required: true },
    { name: "ts", type: "date-time", required: true },
    { name: "input", type: "int64", required: true },
    { name: "output", type: "int64", required: true },
    { name: "cache_write_5m", type: "int64", required: true },
    { name: "cache_write_1h", type: "int64", required: true },
    { name: "cache_read", type: "int64", required: true },
    { name: "speed", type: "string" },
    { name: "is_subagent", type: "boolean", required: true },
  ] satisfies SchemaField[],
  responses: [
    { code: 200, body: "{ accepted, duplicates }" },
    { code: 426, body: "{ error, latest, setup_url }" },
  ],
  /** OPENAPI, `POST /sessions/{sessionId}/summary`, body SummaryRequest { summary }. SETUP calls it optional. */
  summaryPath: "/api/sessions/{sessionId}/summary",
};

/**
 * README, "Running the cache", verbatim. The second prompt is a whitespace
 * and case variant of the first, so it is an exact hit.
 */
export const replSession = [
  { kind: "prompt", text: "> What is a mutex in C++?" },
  { kind: "miss", text: "[ MISS: 54084.26ms | embed 140.98ms, search 0.00ms, llm 37247.75ms ]" },
  { kind: "prompt", text: "> what   IS a MUTEX in c++?" },
  { kind: "hit", text: "[ HIT: 0.00ms ]" },
] as const;

/** README, "Vector search performance": the benchmark binary that produced the scan table. */
export const scanCommand = "bench_vector_scan";

/**
 * README, "Embedding-model evidence", the sentence under the held-out
 * table, verbatim.
 */
export const evidenceVerdict =
  "None clears the resume gate of zero held-out false hits and at least 20% paraphrase recall. This is why the resume does not claim semantic hit rate, tokens saved, or spend reduction.";
