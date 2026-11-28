/**
 * The "stage" on the home page: three small interfaces recreated from my
 * projects, each with one annotation chip.
 *
 * HONESTY RULE: these cards are illustrations of real interfaces. Any number
 * that is not measured and sourced is SAMPLE DATA and the card says so. The
 * `real` lines below are facts from the project READMEs; do not edit them
 * without a source.
 */

export const stage = {
  tracker: {
    project: "claude-tracker",
    title: "Team usage",
    scope: "This week · 4 devices",
    /** SAMPLE DATA — people, token counts and sessions are illustrative. */
    rows: [
      { who: "asha", share: 100, tokens: "41.2M", sessions: 38 },
      { who: "dev", share: 68, tokens: "27.9M", sessions: 24 },
      { who: "meera", share: 47, tokens: "19.4M", sessions: 17 },
      { who: "kabir", share: 20, tokens: "8.1M", sessions: 9 },
    ],
    /** SAMPLE DATA */
    models: [
      { name: "Opus", share: 62 },
      { name: "Sonnet", share: 31 },
      { name: "Haiku", share: 7 },
    ],
    /** real */
    foot: "Counts only. Prompts, responses and files stay on each machine.",
    chip: "Only counts leave the machine",
  },
  cache: {
    project: "semantic-cache",
    title: "llmcache lookup",
    /** real — the hard-negative pair from the eval set */
    prompt: "sort a list in Python",
    nearest: "sort a list in C++",
    /** real — measured scan, Apple Silicon, NEON */
    scan: "100,000 × 768-d vectors",
    /** SAMPLE DATA — an illustrative score for this pair */
    similarity: "0.93",
    /** real — the calibrated embeddinggemma threshold from the README */
    threshold: "0.95",
    foot: "Scan time is measured. The similarity score is sample data.",
    chip: "100k × 768 in 10.9 ms",
  },
  ledger: {
    project: "dealproof",
    title: "Claim ledger",
    /** SAMPLE DATA — an invented seller; the four statuses are the real ones. */
    scope: "Acme Fasteners Ltd.",
    rows: [
      { claim: "Incorporated in 2016", status: "supported" },
      { claim: "42 full-time employees", status: "contradicted" },
      { claim: "ISO 9001 certified", status: "cannot_verify" },
      { claim: "No pending litigation", status: "not_checked" },
    ],
    /** real */
    foot: "Disposition by policy rules, not model judgment.",
    action: "Outreach email · awaiting named approval",
    chip: "Named approver required",
  },
} as const;

export type ClaimStatus = (typeof stage.ledger.rows)[number]["status"];
