import type { ReactNode } from "react";
import { FlowPlate, MemoryPlate, OctoberPlate } from "./Plates";

/* Typesetting primitives for chapters. */

export function P({ children, note, lede }: { children: ReactNode; note?: ReactNode; lede?: boolean }) {
  return (
    <div className="ch-row">
      <p className={lede ? "ch-p ch-lede" : "ch-p"}>{children}</p>
      {note && <aside className="sn">{note}</aside>}
    </div>
  );
}

export function H({ children }: { children: ReactNode }) {
  return (
    <div className="ch-row">
      <h3 className="ch-h">{children}</h3>
    </div>
  );
}

export function Fig({ n, caption, children }: { n: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="ch-fig">
      <div className="ch-fig-plate">{children}</div>
      <figcaption>
        <span className="ch-fig-n">Fig. {n}</span> {caption}
      </figcaption>
    </figure>
  );
}

export function Numbers({ rows }: { rows: [string, string][] }) {
  return (
    <div className="ch-row">
      <table className="ch-numbers">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const C = ({ children }: { children: ReactNode }) => <code className="ch-code">{children}</code>;

/* --------------------------------------------------------------------- */
/* The chapters. First person, and nothing that isn't in the repos or    */
/* the résumé.                                                           */
/* --------------------------------------------------------------------- */

export const CHAPTERS: Record<string, () => ReactNode> = {
  "claude-tracker": () => (
    <>
      <P lede>
        A team that shares Claude subscriptions needs one plain answer: who is using how much, on which model. The obvious way to get it is to
        send everyone&rsquo;s transcripts to a server, and that is exactly what I didn&rsquo;t want to do. claude-tracker is built around one rule:
        the transcripts never leave the machine they were written on.
      </P>
      <H>Counting on the machine</H>
      <P note={<>Prompts, responses and file contents stay local. What leaves is token counts, model usage, speed and session metadata.</>}>
        <C>cctrack</C> is a standalone Rust CLI. It parses the local Claude Code session transcripts and uploads only the numbers to a Go API
        backed by Neon Postgres. A Claude Code plugin, a set of hooks plus a skill, gates session work on an active login and uploads usage
        after every turn, so nobody has to remember to run anything.
      </P>
      <Fig n="I.1" caption="The boundary is the point. Everything inside the dashed line stays on the laptop; one arrow crosses it.">
        <FlowPlate slug="claude-tracker" />
      </Fig>
      <H>Who gets in</H>
      <P>
        Sign-in is Google OAuth, restricted to configured Workspace domains or allowlisted emails. For teams pooling accounts through
        CLIProxyAPI, locally or over Tailscale, every device gets its own key that an admin approves or revokes from the dashboard, and token
        revocation takes effect immediately.
      </P>
      <H>Shipping it like a product</H>
      <P note={<><C>426</C> is HTTP&rsquo;s Upgrade Required. An old CLI isn&rsquo;t dropped; it keeps its usage locally until it&rsquo;s updated.</>}>
        CI runs on every push and pull request across all four components: Go tests against Postgres 17, <C>cargo test --locked</C>,
        TypeScript with Vitest and Vite, and the plugin&rsquo;s own tests. Releases publish four macOS and Linux musl binaries with SHA-256
        checksums. When the API changes, older CLIs get a <C>426</C> and hold their data until they upgrade.
      </P>
      <Numbers
        rows={[
          ["Components", "Rust CLI · Go API · React dashboard · plugin"],
          ["Leaves the machine", "Token counts, model, speed, session metadata"],
          ["Never leaves", "Prompts, responses, file contents"],
          ["Release binaries", "4, macOS + Linux musl, SHA-256"],
          ["CI database", "Postgres 17"],
        ]}
      />
    </>
  ),

  "semantic-cache": () => (
    <>
      <P lede>
        Plenty of prompts are the same question asked twice in slightly different words. semantic-cache is an in-memory cache in C++20 that
        sits in front of an OpenAI-compatible API and answers those repeats from memory, but only when it really is the same question.
        &ldquo;Sort a list in Python&rdquo; and &ldquo;sort a list in C++&rdquo; look alike to an embedding model, and they must never share an
        answer.
      </P>
      <H>A lookup, step by step</H>
      <P note={<>On Apple Silicon (Release, NEON): 100,000 × 768-d in 10,943 µs, 2.99× the scalar loop.</>}>
        A normalized exact match is checked first. On a miss, the prompt is embedded and compared against every stored embedding in{" "}
        <C>FlatVectorStore</C>: one contiguous, row-major <C>std::vector&lt;float&gt;</C> instead of a heap allocation per entry, scanned
        with NEON and AVX2 dot-product kernels. A hundred thousand 768-dimensional vectors take about 10.9 ms.
      </P>
      <Fig n="II.1" caption="The lookup path. Most of the engineering lives in the accented box.">
        <FlowPlate slug="semantic-cache" />
      </Fig>
      <P note={<>Throughput holds at ~26.3 GiB/s from 1,000 to 100,000 vectors, so scan time grows in a straight line with the cache.</>}>
        Because the store is one allocation, the scan streams memory front to back. That is what makes the number steady instead of lucky.
      </P>
      <Fig n="II.2" caption="One allocation. Each row is an embedding; the kernel walks it in SIMD lanes.">
        <MemoryPlate />
      </Fig>
      <H>A budget that means it</H>
      <P>
        The cache enforces a deterministic, accounted memory budget. When it fills, Greedy-Dual-Size eviction weighs each entry by how long it
        took to generate and how many tokens it holds, and removes the loser transactionally from the entry store, the exact index, the vector
        index and the priority heap together, so they can never disagree.
      </P>
      <H>Snapshots that refuse to lie</H>
      <P>
        Warm state is saved as a versioned, little-endian binary snapshot with a CRC-32 checksum, written to a temp file, flushed, synced and
        atomically renamed into place. A corrupt or unreadable snapshot is left untouched rather than overwritten.
      </P>
      <H>Measuring before claiming</H>
      <P note={<>None of the three local embedding models I tested met my bar of zero false hits at 20% recall. The repo says so, and so do I.</>}>
        An offline replay harness runs 190 labelled prompts across 25 clusters, including 50 hard negatives, split 15/10 between threshold
        calibration and a held-out test, across local embedding models.
      </P>
      <Numbers
        rows={[
          ["Flat scan, 100k × 768-d", "~10.9 ms"],
          ["Speed-up over scalar", "2.99×"],
          ["Sustained bandwidth", "~26.3 GiB/s"],
          ["Eval prompts", "190 in 25 clusters"],
          ["Hard negatives", "50"],
          ["Snapshot check", "CRC-32, atomic rename"],
        ]}
      />
    </>
  ),

  "fest-backend": () => (
    <>
      <P lede>
        Twice a year my university&rsquo;s fests, Oasis and Apogee, bring thousands of people to campus at once. Through the Department of
        Visual Media I run the backend they depend on: registration, payments, QR entry at the gates, notifications and food ordering.
      </P>
      <H>What it carries</H>
      <P>
        The Django backend has handled more than ₹2 crore in fest revenue and over 6,000 participants. A TOTP QR entry system has served
        50,000+ requests across more than 100 events, and a real-time Firestore backend for food ordering has processed 50,000+ orders.
      </P>
      <Fig n="III.1" caption="Request path and the services around it.">
        <FlowPlate slug="fest-backend" />
      </Fig>
      <H>Queues, not loops</H>
      <P>
        More than 10,000 transactional emails and dynamic FCM notifications go out through Amazon SES and Celery queues, so a spike at the
        gate never waits on an email.
      </P>
      <H>Run like production</H>
      <P>
        Everything runs as Dockerized services behind NGINX, with Cloudflare DDoS protection and rate limiting in front, admin access only
        through an IP-restricted SSH tunnel, and Prometheus, Loki, Grafana and Sentry watching all of it.
      </P>
      <Numbers
        rows={[
          ["Fest revenue handled", "₹2 Cr+"],
          ["Participants", "6,000+"],
          ["QR entry requests", "50,000+ across 100+ events"],
          ["Food orders", "50,000+"],
          ["Transactional emails", "10,000+"],
        ]}
      />
    </>
  ),

  "five-thousand-beds": () => (
    <>
      <P lede>
        Every student at BITS Pilani needs a bed, and every hostel wing has a fixed number of them. I modelled the university&rsquo;s official
        hostel allocation for more than 5,000 students as a capacity-constrained multiple-knapsack problem.
      </P>
      <Fig n="IV.1" caption="Students are the items, wings are the knapsacks, and the rules decide what fits.">
        <FlowPlate slug="five-thousand-beds" />
      </Fig>
      <P>
        The allocator sits behind Express.js APIs and MongoDB, and enforces wing preferences along with batch-specific occupancy rules.
      </P>
      <H>The rest of the campus</H>
      <P>
        I&rsquo;m now building the Student Welfare Division portal redesign, with a React frontend and a Go API, alongside internal campus
        systems for a student-services ERP and a complaints workflow.
      </P>
      <Numbers
        rows={[
          ["Students allocated", "5,000+"],
          ["Model", "Capacity-constrained multiple knapsack"],
          ["Allocation stack", "Express.js · MongoDB"],
          ["Welfare portal", "React · Go"],
        ]}
      />
    </>
  ),

  harness: () => (
    <>
      <P lede>
        Most agent tuning is somebody changing a prompt and deciding it feels better. The harness is my attempt to make that a measured
        process: a fixed agent loop, a proposer that suggests one change at a time, and a gate that only keeps a change if it beats measured
        noise.
      </P>
      <H>Kernel and plugins</H>
      <P note={<>Paired means the same task and the same seed, with noise calibrated from repeated baseline runs.</>}>
        A fixed loop, the kernel, runs over an ordered list of small plugins. A proposer model reads prior runs and suggests a single change.
        Plugins change every iteration; the kernel changes rarely, only after plugin search plateaus, and under a higher bar.
      </P>
      <Fig n="V.1" caption="Three boundaries: the host, a sandboxed core, and one sandboxed worker per task.">
        <FlowPlate slug="harness" />
      </Fig>
      <H>Keeping it honest</H>
      <P note={<>A grep test fails the build if the core ever names a domain, tool, language or answer format.</>}>
        The core is domain-agnostic. Task semantics live in swappable evaluator modules, and it ships with a toy evaluator and a codegen
        evaluator. Model and tool calls are brokered by the host over JSON lines with allow-listed network egress.
      </P>
      <P>
        Data is split into search, validation and test sets. The proposer never sees validation or test, and test runs only for the final
        report, with every look logged. It works with Claude or any OpenAI-compatible backend, including local Ollama or vLLM, and has an
        offline mock-model demo.
      </P>
    </>
  ),

  hushnote: () => (
    <>
      <P lede>
        hushnote is a local-first meeting notebook for Apple Silicon Macs, built on two rules: recording, transcription and speaker
        attribution happen on the device, and the summary can&rsquo;t say anything it can&rsquo;t point to in the transcript.
      </P>
      <H>Recording without a virtual device</H>
      <P note={<>Writing incrementally to numbered takes means a crash never leaves a zero-byte recording.</>}>
        It captures system audio directly through CoreAudio process taps, and writes 48 kHz mono LPCM incrementally to numbered CAF takes.
      </P>
      <Fig n="VI.1" caption="Two transcription passes, speakers, search, and a summariser that has to cite.">
        <FlowPlate slug="hushnote" />
      </Fig>
      <H>Two passes, then a strict summariser</H>
      <P>
        WhisperKit runs twice: live while recording, then an accuracy-first pass over the whole file after Stop. FluidAudio attributes
        speakers, and transcripts are indexed in SQLite with GRDB and FTS5. Summaries come from a local <C>llama-server</C> or an optional cloud
        provider behind one protocol, and any summary or Q&amp;A claim that can&rsquo;t cite a transcript segment is rejected.
      </P>
    </>
  ),

  dealproof: () => (
    <>
      <P lede>
        Built for ContextCon 05, DealProof screens acquisition targets. A seller says things about their company; DealProof checks each claim
        against outside records and writes down what it found, including when it couldn&rsquo;t find anything.
      </P>
      <H>Identity first</H>
      <P>
        It confirms the legal entity on corroborating identifiers before attaching any record, then evaluates the seller&rsquo;s claims against
        live Crustdata and web sources into a cited claim ledger.
      </P>
      <Fig n="VII.1" caption="Verification flows right; the decision flows back, through a person.">
        <FlowPlate slug="dealproof" />
      </Fig>
      <H>Rules decide, people approve</H>
      <P note={<>About 770 pytest tests back the policy and workers.</>}>
        The final disposition comes from deterministic policy rules, not from an LLM&rsquo;s judgment. Outreach requires a named approval, and
        the email itself is immutable, idempotent and sent once through Resend.
      </P>
      <P>
        Work runs on resumable PostgreSQL step workers using <C>SELECT … FOR UPDATE SKIP LOCKED</C> with 60-second leases, and each case has a
        credit budget enforced in a cost ledger.
      </P>
    </>
  ),

  openlane: () => (
    <>
      <P lede>
        Openlane is an eligibility-aware job and internship finder backed by live employer listings. It matches candidates to roles while
        filtering out the ones they aren&rsquo;t eligible for.
      </P>
      <P>
        It&rsquo;s a solo project, and the largest single workstream on my commit history: 579 commits in October 2026. The repository is
        private, so this volume stays short.
      </P>
      <Fig n="VIII.1" caption="Commits per month in 2026. The darker share of October is Openlane.">
        <OctoberPlate />
      </Fig>
    </>
  ),
};
