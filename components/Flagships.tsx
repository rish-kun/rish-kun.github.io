"use client";

import Stage, { type Callout, type Chapter } from "./Stage";
import { smooth } from "./three/kit";

/* ---------------------------- CSS still lifes (fallbacks) ---------------------------- */

export function CrystalStill() {
  return (
    <div className="still still-crystal">
      <div className="still-block">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="still-shadow" />
    </div>
  );
}

export function MeterStill() {
  return (
    <div className="still still-meter">
      <div className="still-puck">
        <i className="still-slot" />
      </div>
      <div className="still-shadow" />
    </div>
  );
}

/* ------------------------------------ semantic-cache ------------------------------------ */

const fmt = (n: number) => n.toLocaleString("en-US");

const CACHE_CHAPTERS: Chapter[] = [
  {
    kicker: "Lookup",
    title: "Exact match first.",
    body: (
      <p>
        Every prompt is normalized and checked against an exact-match index. If the same question came in before, no
        vector math runs at all.
      </p>
    ),
  },
  {
    kicker: "Scan",
    title: "100,000 vectors. One pass.",
    body: (
      <p>
        On a miss, the prompt&rsquo;s embedding is compared with every stored vector in one flat scan, using hand-written
        NEON and AVX2 dot-product kernels. No approximate index, no recall trade-off.
      </p>
    ),
    aside: (
      <p className="figure">
        <b>10.9</b>
        <span>
          ms for 100,000 × 768-d<sup>1</sup>
        </span>
      </p>
    ),
  },
  {
    kicker: "Memory",
    title: "One contiguous block.",
    body: (
      <p>
        <code>FlatVectorStore</code> keeps every embedding in a single row-major <code>std::vector&lt;float&gt;</code>,
        not one heap allocation per entry. Rows sit back to back in memory, which is why the scan holds about 26.3
        GiB/s from 1,000 to 100,000 vectors.
      </p>
    ),
    aside: (
      <p className="figure">
        <b>2.99×</b>
        <span>
          faster than the scalar loop<sup>1</sup>
        </span>
      </p>
    ),
  },
  {
    kicker: "Eviction",
    title: "Evicted by what it would cost to regenerate.",
    body: (
      <p>
        The cache runs under a fixed, deterministic memory budget. Greedy-Dual-Size eviction weighs each entry by its
        generation latency and token count, then removes the loser from all four structures in one transaction.
      </p>
    ),
  },
  {
    kicker: "Durability",
    title: "Sealed to disk.",
    body: (
      <p>
        Warm state is saved as a versioned, little-endian snapshot with a CRC-32 checksum. It&rsquo;s written to a temp
        file, synced, then atomically renamed. A corrupt snapshot is left untouched, never overwritten.
      </p>
    ),
  },
];

const CACHE_CALLOUTS: Callout[] = [
  { id: "cache-probe", label: "Query", sub: "normalized", show: [0] },
  { id: "cache-exact", label: "Exact-match index", sub: "checked first", show: [0, 3] },
  { id: "cache-rows", label: "FlatVectorStore", sub: "100,000 × 768 floats", show: [1], side: "l" },
  { id: "cache-match", label: "Nearest neighbour", show: [2] },
  { id: "cache-vector", label: "Vector index", show: [3] },
  { id: "cache-entry", label: "Entry store", show: [3] },
  { id: "cache-heap", label: "Priority heap", sub: "Greedy-Dual-Size", show: [3] },
  { id: "cache-seal", label: "CRC-32", sub: "temp → fsync → rename", show: [4] },
];

function cacheHud(f: number, el: HTMLDivElement) {
  const sweep = smooth(0.75, 1.55, f);
  const rows = Math.round(sweep * 100000);
  const ms = (sweep * 10.943).toFixed(1);
  const on = f > 0.55 && f < 1.75;
  el.toggleAttribute("data-on", on);
  const html = `<span><b>${fmt(rows)}</b> / 100,000 rows</span><span><b>${ms}</b> ms</span>`;
  if (el.dataset.last !== html) {
    el.dataset.last = html;
    el.innerHTML = html;
  }
}

export function CacheStage() {
  return (
    <Stage
      kind="cache"
      label="How semantic-cache works"
      chapters={CACHE_CHAPTERS}
      callouts={CACHE_CALLOUTS}
      fallback={<CrystalStill />}
      hud={cacheHud}
    />
  );
}

/* ------------------------------------ claude-tracker ------------------------------------ */

const TRACKER_CHAPTERS: Chapter[] = [
  {
    kicker: "Sealed",
    title: "Your prompts stay on your machine.",
    body: (
      <p>
        <code>cctrack</code> is a Rust CLI that reads Claude Code session transcripts where they already live. Prompts,
        responses and file contents never leave the device.
      </p>
    ),
  },
  {
    kicker: "Inside",
    title: "Parsed where it lives.",
    body: (
      <p>
        Open it up and there&rsquo;s a parser, not a pipe. The CLI turns each transcript into token counts, model usage,
        speed and session metadata, locally, before anything touches the network.
      </p>
    ),
  },
  {
    kicker: "Out",
    title: "Only counts get out.",
    body: (
      <p>
        Those numbers go to a Go API on Neon Postgres, and a React dashboard shows the whole team&rsquo;s plan usage across
        shared Claude subscriptions.
      </p>
    ),
    aside: (
      <dl className="manifest">
        <div>
          <dt>Leaves</dt>
          <dd>tokens · model · speed · session metadata</dd>
        </div>
        <div className="manifest-stays">
          <dt>Stays</dt>
          <dd>prompts · responses · file contents</dd>
        </div>
      </dl>
    ),
  },
  {
    kicker: "Gate",
    title: "No login, no session.",
    body: (
      <p>
        A Claude Code plugin checks for an active login before each session and uploads usage after every turn. Sign-in
        is Google OAuth, limited to allowed Workspace domains or emails, and device keys for shared account pools can
        be revoked instantly.
      </p>
    ),
  },
  {
    kicker: "Ship",
    title: "Four binaries, checksummed.",
    body: (
      <p>
        CI tests all four components on every push. Releases ship four macOS and Linux musl binaries with SHA-256
        checksums. An outdated CLI gets <code>426 Upgrade Required</code> and holds usage locally until it&rsquo;s
        updated.
      </p>
    ),
  },
];

const TRACKER_CALLOUTS: Callout[] = [
  { id: "tracker-slot", label: "The only opening", sub: "a 360° slot", show: [0] },
  { id: "tracker-cap", label: "Machined housing", show: [0], side: "r" },
  { id: "tracker-ring", label: "cctrack", sub: "Rust parser", show: [1] },
  { id: "tracker-discs", label: "Session transcripts", sub: "stay inside", show: [1], side: "l" },
  { id: "tracker-counts", label: "Counts", sub: "→ Go API · Postgres", show: [2] },
  { id: "tracker-led", label: "Plugin gate", sub: "logged in", show: [3] },
  { id: "tracker-chip", label: "4 targets", sub: "SHA-256", show: [4] },
];

export function TrackerStage() {
  return (
    <Stage
      kind="tracker"
      label="How claude-tracker works"
      chapters={TRACKER_CHAPTERS}
      callouts={TRACKER_CALLOUTS}
      fallback={<MeterStill />}
    />
  );
}
