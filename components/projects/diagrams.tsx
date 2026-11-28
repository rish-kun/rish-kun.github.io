import { Flow, FlowBoundary, FlowOut, FlowStep, FlowZone } from "./Flow";
import { Code } from "./Inline";

/**
 * The two flagship diagrams. Every label and figure comes from the public
 * READMEs or docs/copy/portfolio-copy.md; nothing here is illustrative.
 */

const B = ({ children }: { children: React.ReactNode }) => <span className="font-medium text-ink">{children}</span>;

/** claude-tracker: what stays on the machine and what crosses to the server. */
export function ClaudeTrackerFlow() {
  return (
    <Flow
      label="How usage gets from a Claude Code session to the dashboard"
      caption="The path of one turn. The CLI reads transcripts where Claude Code wrote them and sends counts, never content."
    >
      <FlowZone first>On the machine</FlowZone>
      <FlowStep name="Claude Code session" passing>
        Claude Code writes its session transcripts to local disk.
      </FlowStep>
      <FlowStep name="Plugin" kind="hooks + skill" out={<FlowOut value="Every turn" caption="usage is uploaded after it" />}>
        Gates session work on an active login and triggers the upload.
      </FlowStep>
      <FlowStep name="cctrack" kind="Rust CLI">
        Parses the transcripts into token counts, model usage, speed and session metadata.
      </FlowStep>
      <FlowBoundary
        label="network"
        above={
          <>
            <B>Stays here</B> prompts, responses and file contents.
          </>
        }
        below={
          <>
            <B>Uploaded</B> token counts, model usage, speed and session metadata.
          </>
        }
        out={<FlowOut value="0" caption="prompts leave the machine" />}
      />
      <FlowZone>Server</FlowZone>
      <FlowStep name="API" kind="Go" out={<FlowOut value="426" caption="Upgrade Required, old CLIs" />}>
        Google OAuth, restricted to configured Workspace domains or allowlisted emails. Older CLIs receive{" "}
        <Code>426 Upgrade Required</Code> and hold usage locally until updated.
      </FlowStep>
      <FlowStep name="Postgres" kind="Neon" passing>
        Stores what the CLI uploaded.
      </FlowStep>
      <FlowStep name="Dashboard" kind="React" last>
        Plan usage across the team. Admins approve and revoke per-device keys for shared account pools, and token
        revocation is instant.
      </FlowStep>
    </Flow>
  );
}

/** semantic-cache: the request path and where a request can return. */
export function SemanticCacheFlow() {
  return (
    <Flow
      label="The path of one prompt through the cache"
      caption={
        <>
          The request path, with the three places a prompt can return. The REPL and the eval harness drive the same{" "}
          <Code>SemanticCache</Code> class, so the measured path is the shipped path.
        </>
      }
    >
      <FlowStep name="Exact index" out={<FlowOut exit value="Exact hit" caption="stored response returned" />}>
        The prompt is normalized and looked up first, so <Code>{"what   IS a MUTEX in c++?"}</Code> returns the entry for{" "}
        <Code>What is a mutex in C++?</Code>
      </FlowStep>
      <FlowStep
        name="Embed"
        passing
        out={<FlowOut value="27.5–90.7 ms" caption="median, three local models" />}
      >
        On an exact miss the prompt is embedded.
      </FlowStep>
      <FlowStep
        name="Flat scan"
        kind="NEON / AVX2"
        out={<FlowOut exit value="Semantic hit" caption="best match over threshold" />}
      >
        A nearest-neighbour scan over <Code>FlatVectorStore</Code>: every embedding in one contiguous row-major{" "}
        <Code>std::vector&lt;float&gt;</Code>, walked in a straight line. About 10.9 ms for 100,000 768-d vectors.
      </FlowStep>
      <FlowStep name="LLM call" out={<FlowOut exit value="Miss" caption="the model’s response" />}>
        Only a miss reaches the OpenAI-compatible API.
      </FlowStep>
      <FlowStep name="Index" kind="GDS eviction" out={<FlowOut value="256 MiB" caption="default memory cap" />}>
        The response is stored with its embedding. Greedy-Dual-Size eviction, weighted by generation latency and
        token count, keeps accounted memory under the cap.
      </FlowStep>
      <FlowStep name="Snapshot" kind="CRC-32" passing last out={<FlowOut value="100" caption="writes per checkpoint" />}>
        Warm state is written to a versioned binary snapshot through a temp file, flush and sync, then an atomic
        rename, every 100 retained writes by default.
      </FlowStep>
    </Flow>
  );
}
