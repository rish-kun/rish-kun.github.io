/**
 * Artefacts shown in the pane of the project pages. Everything here is
 * copied from a public file, named in the comment above it. Nothing is
 * invented, rounded or re-derived. If a source changes, update this file
 * from it.
 *
 *   TRACKER-README  github.com/rish-kun/claude-tracker · README.md
 *   SETUP           github.com/rish-kun/claude-tracker · docs/setup.md
 *   OPENAPI         github.com/rish-kun/claude-tracker · api/openapi.yaml (cctrack API 0.1.0)
 *   CACHE-README    github.com/rish-kun/semantic-cache · README.md
 *   HUSHNOTE-README github.com/rish-kun/hushnote · README.md
 *   DEAL-README     github.com/rish-kun/contextcon · README.md
 *
 * Numbers that already live elsewhere are imported from there instead:
 * metrics from content/projects.ts and ./extras.ts, the scan and held-out
 * tables from content/research/evaluating-semantic-caching/data.ts, the
 * ingest schema and the REPL session from content/exhibits.ts.
 *
 * No JSX in this file.
 */

const TRACKER = "https://github.com/rish-kun/claude-tracker";
const CACHE = "https://github.com/rish-kun/semantic-cache";
const HUSHNOTE = "https://github.com/rish-kun/hushnote";
const DEAL = "https://github.com/rish-kun/contextcon";

/** Where each exhibit can be checked. */
export const at = {
  trackerReadme: `${TRACKER}#readme`,
  setup: `${TRACKER}/blob/main/docs/setup.md`,
  collected: `${TRACKER}/blob/main/docs/setup.md#what-is-collected`,
  install: `${TRACKER}/blob/main/docs/setup.md#4-install-the-cli-each-developer`,
  pool: `${TRACKER}/blob/main/docs/setup.md#use-the-admins-shared-pool-over-tailscale`,
  openapi: `${TRACKER}/blob/main/api/openapi.yaml`,
  ci: `${TRACKER}/blob/main/.github/workflows/ci.yml`,
  release: `${TRACKER}/blob/main/.github/workflows/release.yml`,
  cacheBuild: `${CACHE}#build`,
  cacheRunning: `${CACHE}#running-the-cache`,
  cacheEviction: `${CACHE}#capacity-and-eviction`,
  cacheSnapshots: `${CACHE}#durable-snapshots`,
  cacheMeasurement: `${CACHE}#measurement`,
  cacheVector: `${CACHE}#vector-search-performance`,
  cacheScan: `${CACHE}#simd-vs-scalar`,
  cacheEvidence: `${CACHE}#embedding-model-evidence`,
  hushnote: `${HUSHNOTE}#how-it-works`,
  dealResult: `${DEAL}#3-the-finished-result`,
} as const;

/* ---------- claude-tracker ---------- */

/** TRACKER-README, the component list, in file order. */
export const trackerLayout = [
  { path: "apps/cli", what: "Rust CLI (cctrack): Google login, transcript parsing, upload." },
  { path: "apps/server", what: "Go API (/api/*), Postgres." },
  { path: "apps/web", what: "Vite + React dashboards." },
  { path: "plugin/cctrack", what: "Claude Code plugin (hooks + skill) that gates work on login and uploads usage." },
  { path: "api/openapi.yaml", what: "The API contract." },
];

/**
 * SETUP, "Use the admin's shared pool over Tailscale", step 3: what
 * `cctrack proxy connect <proxy-url>` reports after checking the key.
 */
export const proxyConnect = {
  command: "cctrack proxy connect",
  outcomes: [
    { state: "approved, ready", means: "You can use it now." },
    { state: "waiting for the admin to approve", means: "The key is pending. Rerun the same command later to check." },
    { state: "key unknown or revoked", means: "Run it again with --new for a new key." },
    { state: "unreachable", means: "Check Tailscale, and that the admin’s Mac is awake." },
  ],
  exit: "It exits 0 when the key is approved or pending, 1 otherwise.",
};

/** SETUP, §4 "Install the CLI", the release-asset table. Each asset has a .sha256 file next to it. */
export const releaseAssets = [
  { machine: "macOS, Apple silicon", target: "aarch64-apple-darwin" },
  { machine: "macOS, Intel", target: "x86_64-apple-darwin" },
  { machine: "Linux x86_64, static", target: "x86_64-unknown-linux-musl" },
  { machine: "Linux arm64, static", target: "aarch64-unknown-linux-musl" },
];

/** OPENAPI, schema CliOutdated: "426 body for a cctrack CLI older than the latest release." All three are required. */
export const cliOutdated = [
  { name: "error", type: "string" },
  { name: "latest", type: "string" },
  { name: "setup_url", type: "string" },
];

/* ---------- semantic-cache ---------- */

/**
 * CACHE-README, "Capacity and eviction", the formula block. Same tokens in
 * the same order; the lines are broken at the operators so they fit the pane.
 */
export const evictionFormula = [
  "replacement_cost =",
  "  latency_weight * generation_latency_seconds",
  "  + token_weight",
  "    * (input_tokens + output_tokens)",
  "priority =",
  "  inflation",
  "  + replacement_cost / max(size_bytes, 1)",
];

/** CACHE-README, "Durable snapshots": what the v1 header contains, in the order the README lists it. */
export const snapshotHeader = [
  "magic",
  "format version",
  "header size",
  "embedding dimensions",
  "record counts",
  "payload length",
  "next entry ID",
  "GDS inflation",
  "CRC-32",
];

/** CACHE-README, "Durable snapshots": the order a save happens in. */
export const snapshotSave = [
  "Validate the complete image",
  "Write it to a unique temporary file beside the target",
  "Flush and sync the file",
  "Rename it over the destination, atomically",
  "Sync the parent directory",
];

/**
 * CACHE-README, "Vector search performance" and "Embedding-model evidence":
 * the commands and their comments. The README sets two of the comments at
 * the end of their command; here each has a line of its own.
 */
export const reproduce = [
  { kind: "cmd", text: "cmake -S . -B build-release -DCMAKE_BUILD_TYPE=Release" },
  { kind: "cmd", text: "cmake --build build-release" },
  { kind: "comment", text: "# the kernel in isolation" },
  { kind: "cmd", text: "./build-release/bench_dot_product" },
  { kind: "comment", text: "# a full nearest-neighbour scan" },
  { kind: "cmd", text: "./build-release/bench_vector_scan" },
  { kind: "gap", text: "" },
  { kind: "comment", text: "# Reproduce the reports offline from the recorded fixtures." },
  { kind: "cmd", text: "python3 tests/evaluate_models.py" },
] as const;

/** CACHE-README, "Build" (the two cmake lines and the requirements) and "Running the cache" (the binary), verbatim. */
export const build = {
  commands: ["cmake -S . -B build -DCMAKE_BUILD_TYPE=Debug", "cmake --build build", "./build/llmcache"],
  requires: "Requires CMake 3.20+, a C++20 compiler, libcurl and nlohmann_json.",
};

/* ---------- Hushnote ---------- */

/** HUSHNOTE-README, "Insight", the provider table, verbatim. */
export const summarizers = [
  { provider: "Managed local llama-server", leaves: "No" },
  { provider: "OpenAI API", leaves: "Yes" },
  { provider: "Anthropic API", leaves: "Yes" },
  { provider: "ChatGPT via Codex App Server", leaves: "Yes" },
  { provider: "claude / codex / opencode CLIs", leaves: "Depends on the CLI’s own account" },
];

/* ---------- DealProof ---------- */

/**
 * DEAL-README, §3 "The finished result". The README labels this an
 * illustration of a claim line "from the product description, not a real
 * company", and the exhibit says the same.
 */
export const claimLine = {
  claim: "“We employ 250 people”",
  status: "cannot_verify",
  why: "A profile-based headcount estimate is lower, but warehouse staff rarely have professional profiles.",
  next: "Request a dated payroll summary.",
};
