// Hand-drawn architecture sketches for the two featured projects.
// Portrait format so one drawing stays legible from 360px phones to desktop.
// Colours and type come from the .d-* classes in globals.css.

function Down({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  return (
    <polygon
      className={accent ? "d-head-accent" : "d-head"}
      points={`${x - 4},${y - 8} ${x + 4},${y - 8} ${x},${y}`}
    />
  );
}

function Right({ x, y, accent }: { x: number; y: number; accent?: boolean }) {
  return (
    <polygon
      className={accent ? "d-head-accent" : "d-head"}
      points={`${x - 8},${y - 4} ${x - 8},${y + 4} ${x},${y}`}
    />
  );
}

function Left({ x, y }: { x: number; y: number }) {
  return (
    <polygon className="d-head" points={`${x + 8},${y - 4} ${x + 8},${y + 4} ${x},${y}`} />
  );
}

export function TrackerFigure() {
  return (
    <svg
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
      <rect className="d-bound" x="8" y="22" width="384" height="236" />
      <text className="d-s" x="20" y="40">
        your machine
      </text>

      <rect className="d-box" x="40" y="54" width="200" height="44" />
      <text className="d-t" x="52" y="73">
        Claude Code session
      </text>
      <text className="d-s" x="52" y="88">
        transcripts on disk
      </text>

      <text className="d-s" x="256" y="68">
        plugin: hooks
      </text>
      <text className="d-s" x="256" y="82">
        and a skill, gates
      </text>
      <text className="d-s" x="256" y="96">
        work on login
      </text>

      <line className="d-line" x1="140" y1="98" x2="140" y2="134" />
      <Down x={140} y={142} />
      <text className="d-s" x="150" y="124">
        after every turn
      </text>

      <rect className="d-box" x="40" y="142" width="200" height="44" />
      <text className="d-t" x="52" y="161">
        cctrack (Rust CLI)
      </text>
      <text className="d-s" x="52" y="176">
        parses transcripts locally
      </text>

      <text className="d-a" x="92" y="216">
        Prompts, responses and file
      </text>
      <text className="d-a" x="92" y="233">
        contents never leave the machine.
      </text>

      <line className="d-accent" x1="70" y1="186" x2="70" y2="314" />
      <Down x={70} y={324} accent />
      <text className="d-s" x="84" y="282">
        uploads token counts, model usage,
      </text>
      <text className="d-s" x="84" y="296">
        speed, session metadata
      </text>

      <rect className="d-box" x="20" y="324" width="170" height="58" />
      <text className="d-t" x="32" y="343">
        Go API
      </text>
      <text className="d-s" x="32" y="358">
        Google OAuth, allowed
      </text>
      <text className="d-s" x="32" y="371">
        domains or emails
      </text>

      <rect className="d-box" x="240" y="324" width="152" height="58" />
      <text className="d-t" x="252" y="343">
        React dashboard
      </text>
      <text className="d-s" x="252" y="358">
        admin approves and
      </text>
      <text className="d-s" x="252" y="371">
        revokes device keys
      </text>
      <line className="d-line" x1="240" y1="353" x2="198" y2="353" />
      <Left x={190} y={353} />

      <line className="d-line" x1="105" y1="382" x2="105" y2="420" />
      <Down x={105} y={428} />

      {/* database cylinder */}
      <path
        className="d-store"
        d="M40 438 v40 a65 9 0 0 0 130 0 v-40 a65 9 0 0 0 -130 0 a65 9 0 0 0 130 0"
      />
      <text className="d-t" x="105" y="472" textAnchor="middle">
        Neon Postgres
      </text>

      <text className="d-s" x="200" y="440">
        426 Upgrade Required:
      </text>
      <text className="d-s" x="200" y="454">
        older CLIs hold usage
      </text>
      <text className="d-s" x="200" y="468">
        locally until updated
      </text>
    </svg>
  );
}

export function CacheFigure() {
  const cells = [
    { x: 24, w: 34, label: "row 0" },
    { x: 58, w: 34, label: "row 1" },
    { x: 92, w: 34, label: "row 2" },
    { x: 126, w: 28, label: "…" },
    { x: 154, w: 50, label: "row n−1" },
  ];
  return (
    <svg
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

      <text className="d-t" x="114" y="24" textAnchor="middle">
        prompt
      </text>
      <line className="d-line" x1="114" y1="32" x2="114" y2="50" />
      <Down x={114} y={58} />

      <rect className="d-box" x="12" y="58" width="204" height="44" />
      <text className="d-t" x="24" y="77">
        exact index
      </text>
      <text className="d-s" x="24" y="92">
        normalized exact match
      </text>
      <line className="d-accent" x1="216" y1="80" x2="298" y2="80" />
      <Right x={306} y={80} accent />
      <text className="d-a" x="250" y="73">
        hit
      </text>

      <line className="d-line" x1="114" y1="102" x2="114" y2="128" />
      <Down x={114} y={136} />
      <text className="d-s" x="124" y="122">
        miss
      </text>

      <rect className="d-box" x="12" y="136" width="204" height="156" />
      <text className="d-t" x="24" y="156">
        FlatVectorStore scan
      </text>
      <text className="d-s" x="24" y="171">
        NEON / AVX2 dot product
      </text>
      {cells.map((c) => (
        <g key={c.x}>
          <rect className="d-cell" x={c.x} y="184" width={c.w} height="22" />
          <text
            className="d-s"
            x={c.x + c.w / 2}
            y="199"
            textAnchor="middle"
            style={{ fontSize: 9 }}
          >
            {c.label}
          </text>
        </g>
      ))}
      <text className="d-s" x="24" y="224">
        {"contiguous std::vector<float>,"}
      </text>
      <text className="d-s" x="24" y="238">
        768 floats per row
      </text>
      <text className="d-a" x="24" y="262">
        100,000 rows in ~10.9 ms,
      </text>
      <text className="d-a" x="24" y="279">
        2.99× over scalar
      </text>
      <line className="d-accent" x1="216" y1="214" x2="298" y2="214" />
      <Right x={306} y={214} accent />
      <text className="d-a" x="226" y="190">
        above
      </text>
      <text className="d-a" x="226" y="206">
        threshold
      </text>

      <rect className="d-box" x="306" y="58" width="86" height="180" />
      <text className="d-t" x="349" y="136" textAnchor="middle">
        return
      </text>
      <text className="d-t" x="349" y="152" textAnchor="middle">
        cached
      </text>
      <text className="d-t" x="349" y="168" textAnchor="middle">
        response
      </text>

      <line className="d-line" x1="114" y1="292" x2="114" y2="318" />
      <Down x={114} y={326} />
      <text className="d-s" x="124" y="312">
        miss
      </text>

      <rect className="d-box" x="12" y="326" width="204" height="44" />
      <text className="d-t" x="24" y="345">
        LLM API
      </text>
      <text className="d-s" x="24" y="360">
        OpenAI-compatible
      </text>

      <line className="d-line" x1="114" y1="370" x2="114" y2="396" />
      <Down x={114} y={404} />

      <rect className="d-box" x="12" y="404" width="204" height="60" />
      <text className="d-t" x="24" y="423">
        insert under budget
      </text>
      <text className="d-s" x="24" y="438">
        memory cap, GDS eviction by
      </text>
      <text className="d-s" x="24" y="452">
        latency and token count
      </text>

      <line className="d-bound" x1="114" y1="464" x2="114" y2="494" />
      <Down x={114} y={502} />

      <rect className="d-store" x="12" y="502" width="204" height="60" />
      <text className="d-t" x="24" y="521">
        snapshot, CRC-32
      </text>
      <text className="d-s" x="24" y="536">
        temp file, flush/sync,
      </text>
      <text className="d-s" x="24" y="550">
        atomic rename
      </text>

      <text className="d-s" x="232" y="524">
        corrupt snapshots
      </text>
      <text className="d-s" x="232" y="538">
        are left untouched,
      </text>
      <text className="d-s" x="232" y="552">
        never overwritten
      </text>
    </svg>
  );
}
