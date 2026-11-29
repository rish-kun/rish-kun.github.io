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

/** One line of the plate's text equivalent: where the flow is, and what happens there and where it goes next. */
export interface AtlasFlowStep {
  title: string;
  text: string;
}

export interface AtlasPlate {
  /** What the drawing shows; names the figure for screen readers. */
  label: string;
  /** The plate's short title, shown above the drawing on Home. */
  title: string;
  /** The question the control asks. */
  legend: string;
  /**
   * "routes": the three choices are alternative paths through the system (a prompt takes one).
   * "stages": they are consecutive stages of one flow, and the control says so.
   */
  kind: "routes" | "stages";
  /** The route drawn when the page arrives. */
  initial: AtlasKey;
  routes: AtlasRoute[];
  /** The whole drawing in words, in order, with every connection and condition: the text equivalent ("Read the flow"). */
  flow: AtlasFlowStep[];
  /** Values of the metrics (content/projects.ts or extras.ts) shown as the result beside the decision. */
  results: string[];
}

const stage = (n: number) => cachePipeline.stages[n - 1];
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const F = trackerFlow;
const [PLUGIN, TRANSCRIPTS, CCTRACK] = F.local.nodes;
const [API, POSTGRES, DASHBOARD] = F.server.nodes;

export const atlas: Record<string, AtlasPlate> = {
  "semantic-cache": {
    label: cachePipeline.label,
    title: "The request path",
    legend: "Follow a prompt",
    kind: "routes",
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
          "The prompt is embedded, every stored vector is scanned, and the best match meets or exceeds the threshold, so the neighbour’s response comes back. No LLM call.",
      },
      {
        key: "c",
        name: "Miss",
        readout:
          "The store is empty or no match meets the threshold, so the LLM is called and its response comes back. A response that fits the memory cap is indexed and charged to it, with Greedy-Dual-Size evicting to stay under; one too large is returned but not cached.",
      },
    ],
    flow: [
      {
        title: `${stage(1).n}. Exact key.`,
        text: "The prompt is normalised and looked up by its exact key. A stored prompt, or a whitespace or case variant of one, is an exact hit: the stored response is returned, with no embedding call and no LLM call. Otherwise the prompt goes to step 2.",
      },
      {
        title: `${stage(2).n}. Embed.`,
        text: `${stage(2).detail}. The embedding goes to step 3.`,
      },
      {
        title: `${stage(3).n}. Scan every vector.`,
        text: `${stage(3).detail}. The best score goes to step 4.`,
      },
      {
        title: `${stage(4).n}. Threshold.`,
        text: "If the best match meets or exceeds the threshold, it is a semantic hit: the neighbour’s response is returned, with no LLM call, and the hit refreshes the entry’s eviction priority. If the store is empty or no match meets the threshold, the prompt goes to step 5.",
      },
      {
        title: `${stage(5).n}. LLM.`,
        text: `The LLM is called. ${stage(5).detail}. The response is returned to the caller and goes to step 6.`,
      },
      {
        title: `${stage(6).n}. Store, account, evict.`,
        text: "If the response fits the memory cap, the entry is indexed and charged to the memory budget, Greedy-Dual-Size evicts to stay under the cap, and a checkpoint is taken every 100 retained writes (configurable). A response too large to fit is returned but not cached.",
      },
    ],
    results: ["~10.9 ms", "2.99×", "0 of 3"],
  },
  "claude-tracker": {
    label: F.label,
    title: "The data flow",
    legend: "Explore the usage flow",
    kind: "stages",
    initial: "b",
    routes: [
      {
        key: "a",
        name: "Local",
        readout:
          "The plugin’s hooks gate the session on login and run the CLI after every turn. cctrack parses the session transcripts locally: raw prompts, responses, and file contents never leave the machine.",
      },
      {
        key: "b",
        name: "Upload",
        readout:
          "cctrack sends an HTTPS upload to the Go API, carrying token counts, model and speed, session metadata, and an optional 1–2 line summary.",
      },
      {
        key: "c",
        name: "API & dashboard",
        readout:
          "The Go API takes Google sign-ins from allowed domains or emails and stores usage per response and per session in Neon Postgres. The React dashboard reads usage through the API: each person sees their own; admins see the whole team and can revoke tokens.",
      },
    ],
    flow: [
      {
        title: `Local, ${PLUGIN.n}. ${PLUGIN.title}.`,
        text: `${PLUGIN.detail}. Claude Code writes the ${lower(TRANSCRIPTS.title)}, which are ${lower(TRANSCRIPTS.detail)}.`,
      },
      {
        title: `Local, ${CCTRACK.n}. ${CCTRACK.title}.`,
        text: `The ${CCTRACK.detail}, parses the transcripts on the machine. ${F.local.keep.detail} never leave it. cctrack hands the usage to step ${F.wire.n}.`,
      },
      {
        title: `Upload, ${F.wire.n}. ${F.wire.title}.`,
        text: `cctrack sends token counts, model and speed, session metadata, and an optional 1–2 line summary to the Go API, step ${API.n}.`,
      },
      {
        title: `API & dashboard, ${API.n}. ${API.title}.`,
        text: `It serves /api/*, with Google sign-in restricted to allowed domains or emails, and stores usage per response and per session in ${POSTGRES.title}. It serves that usage to step ${DASHBOARD.n}.`,
      },
      {
        title: `API & dashboard, ${DASHBOARD.n}. ${DASHBOARD.title}.`,
        text: "The dashboard reads usage through the Go API: each person sees their own usage; admins see the whole team and can revoke tokens.",
      },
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
