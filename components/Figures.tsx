// Architecture sketches for the two featured projects.
//
// Each figure exists twice. From 640px up, where there is room to draw it at
// full size, it is an SVG (the drawings come from the design/a branch,
// restyled with this site's tokens in globals.css). Below that it is a plain
// HTML flow with body-size text, because a scaled-down SVG is unreadable on
// a phone. Only one of the two is ever displayed.

const SVG_CLASS = "hidden h-auto w-full max-w-[26rem] sm:block";

function Down({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  return (
    <polygon
      className={accent ? "fig-head-accent" : "fig-head"}
      points={`${x - 4},${y - 8} ${x + 4},${y - 8} ${x},${y}`}
    />
  );
}

function Right({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  return (
    <polygon
      className={accent ? "fig-head-accent" : "fig-head"}
      points={`${x - 8},${y - 4} ${x - 8},${y + 4} ${x},${y}`}
    />
  );
}

function Left({ x, y }: { x: number; y: number }) {
  return (
    <polygon className="fig-head" points={`${x + 8},${y - 4} ${x + 8},${y + 4} ${x},${y}`} />
  );
}

function TrackerSvg() {
  return (
    <svg
      className={SVG_CLASS}
      viewBox="0 0 400 506"
      role="img"
      aria-labelledby="fig1-title fig1-desc"
    >
      <title id="fig1-title">claude-tracker data flow</title>
      <desc id="fig1-desc">
        On your machine, a Claude Code plugin runs the cctrack Rust CLI after
        every turn. The CLI parses session transcripts locally and uploads only
        token counts, model usage, speed and session metadata to a Go API, which
        stores them in Neon Postgres. A React dashboard reads from the API and
        lets an admin approve or revoke device keys.
      </desc>

      {/* trust boundary */}
      <rect className="fig-bound" x="8" y="22" width="384" height="236" />
      <text className="fig-s" x="20" y="40">
        your machine
      </text>

      <rect className="fig-box" x="40" y="54" width="200" height="44" />
      <text className="fig-t" x="52" y="73">
        Claude Code session
      </text>
      <text className="fig-s" x="52" y="88">
        transcripts on disk
      </text>

      <text className="fig-s" x="256" y="68">
        plugin: hooks
      </text>
      <text className="fig-s" x="256" y="82">
        and a skill, gates
      </text>
      <text className="fig-s" x="256" y="96">
        work on login
      </text>

      <line className="fig-line" x1="140" y1="98" x2="140" y2="134" />
      <Down x={140} y={142} />
      <text className="fig-s" x="150" y="124">
        after every turn
      </text>

      <rect className="fig-box" x="40" y="142" width="200" height="44" />
      <text className="fig-t" x="52" y="161">
        cctrack (Rust CLI)
      </text>
      <text className="fig-s" x="52" y="176">
        parses transcripts locally
      </text>

      <text className="fig-a" x="92" y="216">
        Prompts, responses and file
      </text>
      <text className="fig-a" x="92" y="233">
        contents never leave the machine.
      </text>

      <line className="fig-accent" x1="70" y1="186" x2="70" y2="314" />
      <Down x={70} y={324} accent />
      <text className="fig-s" x="84" y="282">
        uploads token counts, model usage,
      </text>
      <text className="fig-s" x="84" y="296">
        speed, session metadata
      </text>

      <rect className="fig-box" x="20" y="324" width="170" height="58" />
      <text className="fig-t" x="32" y="343">
        Go API
      </text>
      <text className="fig-s" x="32" y="358">
        Google OAuth, allowed
      </text>
      <text className="fig-s" x="32" y="371">
        domains or emails
      </text>

      <rect className="fig-box" x="240" y="324" width="152" height="58" />
      <text className="fig-t" x="252" y="343">
        React dashboard
      </text>
      <text className="fig-s" x="252" y="358">
        admin approves and
      </text>
      <text className="fig-s" x="252" y="371">
        revokes device keys
      </text>
      <line className="fig-line" x1="240" y1="353" x2="198" y2="353" />
      <Left x={190} y={353} />

      <line className="fig-line" x1="105" y1="382" x2="105" y2="420" />
      <Down x={105} y={428} />

      {/* database cylinder */}
      <path
        className="fig-store"
        d="M40 438 v40 a65 9 0 0 0 130 0 v-40 a65 9 0 0 0 -130 0 a65 9 0 0 0 130 0"
      />
      <text className="fig-t" x="105" y="472" textAnchor="middle">
        Neon Postgres
      </text>

      <text className="fig-s" x="200" y="440">
        426 Upgrade Required:
      </text>
      <text className="fig-s" x="200" y="454">
        older CLIs hold usage
      </text>
      <text className="fig-s" x="200" y="468">
        locally until updated
      </text>
    </svg>
  );
}

function CacheSvg() {
  const cells = [
    { x: 24, w: 34, label: "row 0" },
    { x: 58, w: 34, label: "row 1" },
    { x: 92, w: 34, label: "row 2" },
    { x: 126, w: 28, label: "…" },
    { x: 154, w: 50, label: "row n−1" },
  ];
  return (
    <svg
      className={SVG_CLASS}
      viewBox="0 0 400 580"
      role="img"
      aria-labelledby="fig2-title fig2-desc"
    >
      <title id="fig2-title">semantic-cache lookup path</title>
      <desc id="fig2-desc">
        A prompt is first checked against a normalized exact-match index. On a
        miss, its embedding is compared against every row of FlatVectorStore, a
        single contiguous vector of floats, with NEON or AVX2 dot products. A
        match above the threshold returns the cached response. Otherwise the
        request goes to the OpenAI-compatible LLM API and the response is
        inserted under a memory budget with Greedy-Dual-Size eviction. Cache
        state is persisted to a CRC-32 checksummed snapshot through a temp file,
        flush and sync, and an atomic rename.
      </desc>

      <text className="fig-t" x="114" y="24" textAnchor="middle">
        prompt
      </text>
      <line className="fig-line" x1="114" y1="32" x2="114" y2="50" />
      <Down x={114} y={58} />

      <rect className="fig-box" x="12" y="58" width="204" height="44" />
      <text className="fig-t" x="24" y="77">
        exact index
      </text>
      <text className="fig-s" x="24" y="92">
        normalized exact match
      </text>
      <line className="fig-accent" x1="216" y1="80" x2="298" y2="80" />
      <Right x={306} y={80} accent />
      <text className="fig-a" x="250" y="73">
        hit
      </text>

      <line className="fig-line" x1="114" y1="102" x2="114" y2="128" />
      <Down x={114} y={136} />
      <text className="fig-s" x="124" y="122">
        miss
      </text>

      <rect className="fig-box" x="12" y="136" width="204" height="156" />
      <text className="fig-t" x="24" y="156">
        FlatVectorStore scan
      </text>
      <text className="fig-s" x="24" y="171">
        NEON / AVX2 dot product
      </text>
      {cells.map((c) => (
        <g key={c.x}>
          <rect className="fig-cell" x={c.x} y="184" width={c.w} height="22" />
          <text
            className="fig-s"
            x={c.x + c.w / 2}
            y="199"
            textAnchor="middle"
            style={{ fontSize: 9 }}
          >
            {c.label}
          </text>
        </g>
      ))}
      <text className="fig-s" x="24" y="224">
        {"contiguous std::vector<float>,"}
      </text>
      <text className="fig-s" x="24" y="238">
        768 floats per row
      </text>
      <text className="fig-a" x="24" y="262">
        100,000 rows in ~10.9 ms,
      </text>
      <text className="fig-a" x="24" y="279">
        2.99× over scalar
      </text>
      <line className="fig-accent" x1="216" y1="214" x2="298" y2="214" />
      <Right x={306} y={214} accent />
      <text className="fig-a" x="226" y="190">
        above
      </text>
      <text className="fig-a" x="226" y="206">
        threshold
      </text>

      <rect className="fig-box" x="306" y="58" width="86" height="180" />
      <text className="fig-t" x="349" y="136" textAnchor="middle">
        return
      </text>
      <text className="fig-t" x="349" y="152" textAnchor="middle">
        cached
      </text>
      <text className="fig-t" x="349" y="168" textAnchor="middle">
        response
      </text>

      <line className="fig-line" x1="114" y1="292" x2="114" y2="318" />
      <Down x={114} y={326} />
      <text className="fig-s" x="124" y="312">
        miss
      </text>

      <rect className="fig-box" x="12" y="326" width="204" height="44" />
      <text className="fig-t" x="24" y="345">
        LLM API
      </text>
      <text className="fig-s" x="24" y="360">
        OpenAI-compatible
      </text>

      <line className="fig-line" x1="114" y1="370" x2="114" y2="396" />
      <Down x={114} y={404} />

      <rect className="fig-box" x="12" y="404" width="204" height="60" />
      <text className="fig-t" x="24" y="423">
        insert under budget
      </text>
      <text className="fig-s" x="24" y="438">
        memory cap, GDS eviction by
      </text>
      <text className="fig-s" x="24" y="452">
        latency and token count
      </text>

      <line className="fig-bound" x1="114" y1="464" x2="114" y2="494" />
      <Down x={114} y={502} />

      <rect className="fig-store" x="12" y="502" width="204" height="60" />
      <text className="fig-t" x="24" y="521">
        snapshot, CRC-32
      </text>
      <text className="fig-s" x="24" y="536">
        temp file, flush/sync,
      </text>
      <text className="fig-s" x="24" y="550">
        atomic rename
      </text>

      <text className="fig-s" x="232" y="524">
        corrupt snapshots
      </text>
      <text className="fig-s" x="232" y="538">
        are left untouched,
      </text>
      <text className="fig-s" x="232" y="552">
        never overwritten
      </text>
    </svg>
  );
}

/* ---------- Narrow-screen flow version ---------- */

function Step({
  title,
  children,
  store,
}: {
  title: React.ReactNode;
  children?: React.ReactNode;
  store?: boolean;
}) {
  return (
    <li
      className={`rounded-lg border border-line-strong px-3.5 py-3 ${
        store ? "bg-sunken" : "bg-surface"
      }`}
    >
      <p className="text-sm font-semibold text-ink">{title}</p>
      {children && <div className="mt-1 space-y-1.5 text-sm text-muted">{children}</div>}
    </li>
  );
}

/** A downward connector between two steps, with an optional label. */
function Flow({ label, accent }: { label?: string; accent?: boolean }) {
  return (
    <li aria-hidden={label ? undefined : true} className="flex items-stretch gap-3 pl-5">
      <span className="relative flex w-3 flex-none justify-center">
        <span className={`w-px ${accent ? "bg-accent" : "bg-muted"}`} />
        <span
          className={`absolute bottom-0 h-0 w-0 border-x-4 border-t-[7px] border-x-transparent ${
            accent ? "border-t-accent" : "border-t-muted"
          }`}
        />
      </span>
      <span
        className={`min-h-7 py-1.5 text-sm ${
          accent ? "font-semibold text-accent-ink" : "text-muted"
        }`}
      >
        {label}
      </span>
    </li>
  );
}

/** A branch that leaves the main path, such as a cache hit. */
function Exit({ when, then }: { when: string; then: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 rounded-md bg-accent-soft px-2.5 py-1.5 font-semibold text-accent-ink">
      <span>{when}</span>
      <span aria-hidden>→</span>
      <span>{then}</span>
    </p>
  );
}

const FLOW_CLASS = "flex flex-col sm:hidden";

function TrackerFlow() {
  return (
    <ol className={FLOW_CLASS} aria-label="claude-tracker data flow">
      <li className="rounded-xl border border-dashed border-muted p-3">
        <p className="mb-2 text-sm font-semibold text-muted">Your machine</p>
        <ol className="flex flex-col">
          <Step title="Claude Code session">
            <p>Transcripts on disk. A plugin (hooks and a skill) gates work on login.</p>
          </Step>
          <Flow label="after every turn" />
          <Step title="cctrack (Rust CLI)">
            <p>Parses transcripts locally.</p>
          </Step>
        </ol>
        <p className="mt-3 text-sm font-semibold text-accent-ink">
          Prompts, responses and file contents never leave the machine.
        </p>
      </li>
      <Flow accent label="uploads token counts, model usage, speed, session metadata" />
      <Step title="Go API">
        <p>Google OAuth, allowed domains or emails.</p>
        <p>426 Upgrade Required: older CLIs hold usage locally until updated.</p>
      </Step>
      <Flow label="stores" />
      <Step title="Neon Postgres" store />
      <li className="mt-4">
        <ol>
          <Step title="React dashboard">
            <p>Reads from the Go API. An admin approves and revokes device keys.</p>
          </Step>
        </ol>
      </li>
    </ol>
  );
}

function CacheFlow() {
  return (
    <ol className={FLOW_CLASS} aria-label="semantic-cache lookup path">
      <Step title="Prompt" />
      <Flow />
      <Step title="Exact index">
        <p>Normalized exact match.</p>
        <Exit when="Hit" then="return cached response" />
      </Step>
      <Flow label="miss" />
      <Step title="FlatVectorStore scan">
        <p>
          NEON / AVX2 dot product over a contiguous <code>{"std::vector<float>"}</code>, 768
          floats per row.
        </p>
        <p className="font-semibold text-accent-ink">
          100,000 rows in ~10.9 ms, 2.99× over scalar
        </p>
        <Exit when="Above threshold" then="return cached response" />
      </Step>
      <Flow label="miss" />
      <Step title="LLM API">
        <p>OpenAI-compatible.</p>
      </Step>
      <Flow />
      <Step title="Insert under budget">
        <p>Memory cap, GDS eviction by latency and token count.</p>
      </Step>
      <Flow label="persisted" />
      <Step title="Snapshot, CRC-32" store>
        <p>Temp file, flush/sync, atomic rename.</p>
        <p>Corrupt snapshots are left untouched, never overwritten.</p>
      </Step>
    </ol>
  );
}

/* ---------- Public components ---------- */

export function TrackerFigure() {
  return (
    <>
      <TrackerSvg />
      <TrackerFlow />
    </>
  );
}

export function CacheFigure() {
  return (
    <>
      <CacheSvg />
      <CacheFlow />
    </>
  );
}
