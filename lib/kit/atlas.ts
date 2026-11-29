/**
 * The atlas: one interactive drawing per flagship, showing a mechanism the
 * project page and the public README already describe. Every word here is
 * taken from lib/kit/flagships.ts (the pipeline and the data flow) or from
 * content/projects.ts; nothing is new. A drawing lets the reader pick one of
 * three routes through the system, and this file says what each route is.
 *
 * No JSX: the drawings are in components/kit/atlas/.
 */
import { cachePipeline, trackerFlow } from "./flagships";

/** The three routes of a plate. The drawings mark their parts with on-a, on-b, on-c. */
export type AtlasKey = "a" | "b" | "c";

export interface AtlasRoute {
  key: AtlasKey;
  /** The label on the control. */
  name: string;
  /** One or two sentences shown under the drawing while the route is picked. */
  readout: string;
}

export interface AtlasPlate {
  /** What the drawing shows; names the figure for screen readers. */
  label: string;
  /** The plate's short title, shown above the drawing on Home. */
  title: string;
  /** The question the control asks. */
  legend: string;
  /** The route drawn when the page arrives. */
  initial: AtlasKey;
  routes: AtlasRoute[];
  /** The whole drawing in words, in order: the text equivalent. */
  steps: string[];
  /** Values of the metrics (content/projects.ts or extras.ts) shown as the result beside the decision. */
  results: string[];
}

const stage = (n: number) => cachePipeline.stages[n - 1];
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const F = trackerFlow;

export const atlas: Record<string, AtlasPlate> = {
  "semantic-cache": {
    label: cachePipeline.label,
    title: "The request path",
    legend: "Follow a prompt",
    initial: "b",
    routes: [
      {
        key: "a",
        name: "Exact hit",
        readout:
          "A stored prompt, or a whitespace or case variant of one, hits at step 1 and the stored response comes back. No embedding call, no LLM call.",
      },
      {
        key: "b",
        name: "Semantic hit",
        readout:
          "The prompt is embedded, every stored vector is scanned, and the best score clears the threshold, so the neighbour’s response comes back. No LLM call.",
      },
      {
        key: "c",
        name: "Miss",
        readout:
          "The best score is below the threshold, so the LLM is called. Its response is indexed and charged to the memory budget, and Greedy-Dual-Size decides what to evict.",
      },
    ],
    steps: cachePipeline.stages.map(
      (s) => `${s.title}. ${s.detail}.${s.exit ? ` ${s.exit.title}: ${lower(s.exit.detail)}.` : ""}`,
    ),
    results: ["~10.9 ms", "2.99×", "0 of 3"],
  },
  "claude-tracker": {
    label: F.label,
    title: "The data flow",
    legend: "Follow a turn’s usage",
    initial: "b",
    routes: [
      {
        key: "a",
        name: "Machine",
        readout:
          "The plugin’s hooks gate the session on login and run the CLI after every turn. cctrack parses the session transcripts locally: raw prompts, responses, and file contents never leave the machine.",
      },
      {
        key: "b",
        name: "Wire",
        readout:
          "The HTTPS upload carries token counts, model and speed, session metadata, and an optional 1–2 line summary.",
      },
      {
        key: "c",
        name: "Server",
        readout:
          "The Go API takes Google sign-ins from allowed domains or emails and stores usage per response and per session in Neon Postgres. The React dashboard shows each person their own usage; admins see the whole team and can revoke tokens.",
      },
    ],
    steps: [
      ...F.local.nodes.map((n) => `${F.local.title}: ${n.title}. ${n.detail}.`),
      `${F.local.keep.title}: ${lower(F.local.keep.detail)}.`,
      `${F.wire.title}: ${F.wire.items.map(lower).join(", ")}.`,
      ...F.server.nodes.map((n) => `${F.server.title}: ${n.title}. ${n.detail}.`),
    ],
    results: ["0", "4 components"],
  },
};

export const getPlate = (slug: string): AtlasPlate | undefined => atlas[slug];
export const hasPlate = (slug: string) => slug in atlas;

/** Short labels for the six pipeline stages, as lettered on the drawing. The full titles are in flagships.ts. */
export const cacheStageLabel: Record<number, string> = {
  1: "Exact key",
  2: "Embed",
  3: "Scan every vector",
  4: "Threshold",
  5: "LLM",
  6: "Store, account, evict",
};

export { stage as cacheStage };
