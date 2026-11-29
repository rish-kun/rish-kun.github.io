import { Note, Table, TextLink } from "@/components/ui";
import { Parts, Step, Steps } from "../parts";

/* ---------- BITS fest backend ---------- */

export function FestHow() {
  return (
    <>
      <Parts
        label="Parts of the fest backend"
        rows={[
          {
            part: "Registration and payments",
            does: "Django. Handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
          },
          {
            part: "Entry",
            does: "A TOTP QR system that served 50,000+ requests across 100+ events.",
          },
          {
            part: "Food ordering",
            does: "A real-time Firestore backend that processed 50,000+ orders.",
          },
          {
            part: "Notifications",
            does: "10,000+ transactional emails and dynamic FCM notifications via Amazon SES and Celery queues.",
          },
          {
            part: "Operations",
            does: "Dockerized services behind NGINX, with Cloudflare DDoS protection, rate limiting, and admin access only through an IP-restricted SSH tunnel.",
          },
          {
            part: "Observability",
            does: "Prometheus, Loki, and Grafana for metrics and logs; Sentry for error tracking.",
          },
        ]}
      />
    </>
  );
}

/* ---------- University admin systems ---------- */

export function AdminHow() {
  return (
    <Parts
      label="University systems I work on"
      rows={[
        {
          part: "Hostel allocation",
          does: "The official allocation for 5,000+ students, modelled as a capacity-constrained multiple-knapsack problem. Express.js APIs over MongoDB enforce wing preferences and batch-specific occupancy rules.",
        },
        {
          part: "Student Welfare Division portal",
          does: "A redesign I’m building now, with a React frontend and Go API.",
        },
        {
          part: "Student services ERP",
          does: "An internal campus system for student services.",
        },
        {
          part: "Complaints",
          does: "An internal complaints workflow.",
        },
      ]}
    />
  );
}

/* ---------- Self-evolving agent harness ---------- */

export function HarnessOverview() {
  return (
    <>
      <p>
        The harness is built around one question: when an agent change scores higher, did it actually beat run-to-run
        noise?
      </p>
    </>
  );
}

export function HarnessHow() {
  return (
    <>
      <Steps label="One iteration of the harness">
        <Step title="The kernel runs the agent">
          A fixed loop (the kernel) runs an ordered list of small plugins on each task.
        </Step>
        <Step title="A proposer suggests one change">
          A proposer model inspects earlier runs and suggests a single change, so each effect stays attributable.
        </Step>
        <Step title="The gate tests against measured noise">
          Changes run on paired tasks (same task, same seed) and stay only if they beat noise calibrated from repeated
          baseline runs.
        </Step>
        <Step title="Plugins change often, the kernel rarely">
          Plugins can change every iteration. The kernel changes only after plugin search plateaus, and under a stricter
          bar.
        </Step>
      </Steps>

      <h3 id="boundaries">Three trust boundaries</h3>
      <Parts
        label="Trust boundaries in the harness"
        rows={[
          { part: "Host CLI", does: "Brokers every model and tool call over JSON lines with allow-listed network egress." },
          { part: "Core", does: "Runs in its own sandbox." },
          { part: "Workers", does: "One sandboxed worker per task." },
        ]}
      />

      <h3 id="splits">Data the proposer never sees</h3>
      <p>
        Tasks are split into search, validation, and test sets. The proposer never sees validation or test. Test runs
        only for the final report, with every access logged.
      </p>

      <h3 id="domain-agnostic">Domain-agnostic core</h3>
      <p>
        The core never names a domain, tool, language, or answer format, enforced by a grep test. Task semantics live in
        swappable evaluator modules (a toy evaluator and a codegen evaluator ship with it). It supports Claude and any
        OpenAI-compatible backend, including local Ollama or vLLM, plus an offline mock-model demo.
      </p>
    </>
  );
}

/* ---------- Hushnote ---------- */

export function HushnoteOverview() {
  return (
    <>
      <p>
        By capturing system audio directly, Hushnote records calls from any app without a virtual audio device.
      </p>
      <p>
        Nothing leaves the Mac unless you choose a cloud summarizer. It is a developer-signed prototype: call-app
        capture quality, long sessions, and sleep/wake behaviour still need checking on actual Macs.
      </p>
    </>
  );
}

export function HushnoteHow() {
  return (
    <>
      <p>Three independent pipelines share one SQLite store.</p>
      <Parts
        label="Hushnote pipelines"
        rows={[
          {
            part: "Capture",
            does: (
              <>
                An actor records system audio via CoreAudio process taps, normalizing to 48 kHz mono LPCM and writing
                incrementally to a CAF file so crashes still leave playable audio. Each attempt writes a numbered take
                because opening a file for writing truncates it.
              </>
            ),
          },
          {
            part: "Speech",
            does: (
              <>
                Two WhisperKit passes: a live streaming decoder during capture, followed by an accuracy-first full-file
                pass after Stop that replaces every segment. FluidAudio then diarizes and attributes speakers.
              </>
            ),
          },
          {
            part: "Insight",
            does: (
              <>
                Pluggable summarizers behind one protocol: a managed local <code>llama-server</code> or an optional
                cloud provider. Any summary or Q&amp;A claim that cannot cite a transcript segment is rejected.
              </>
            ),
          },
          {
            part: "Storage",
            does: <>GRDB over SQLite with numbered migrations and FTS5 transcript search.</>,
          },
        ]}
      />
      <Note title="Why Summary waits for Stop">
        Summary and Ask stay disabled during live capture because the final pass re-mints every segment ID, which would
        break citations made against provisional text.
      </Note>
    </>
  );
}

/* ---------- DealProof ---------- */

export function DealProofOverview() {
  return (
    <>
      <p>
        DealProof handles first-pass screening of acquisition or investment targets: the research an analyst does by
        hand across company databases, registries, and seller pitch decks.
      </p>
      <p>
        The core rule is that a wrong answer is worse than “cannot verify”. The model only extracts and drafts. Fixed
        rules decide the outcome, every fact links to a source record, and a person approves the single email sent to
        the seller.
      </p>
    </>
  );
}

export function DealProofHow() {
  return (
    <>
      <Steps label="How DealProof screens a company">
        <Step title="Confirm which company this is">
          Identity is <code>confirmed</code> only on a corroborating identifier such as a domain, registry ID, or
          founding year. A name match alone never confirms, so nothing attaches to a lookalike.
        </Step>
        <Step title="Check each claim against outside records">
          Seller claims are checked against live Crustdata and web sources. Each extracted value is checked against its
          source span before the rules use it.
        </Step>
        <Step title="Write the claim ledger">
          Each claim gets a status along with the source link, exact passage, and record date. A claim no source can
          settle is marked <code>cannot_verify</code> and names the missing document.
        </Step>
        <Step title="Let the rules decide">
          The disposition comes from deterministic policy rules rather than model judgment, covered by ~770 pytest tests.
        </Step>
        <Step title="Ask a person before anything is sent">
          The request to the seller is drafted as one email. A named, signed-in user approves an immutable revision,
          which is sent at most once.
        </Step>
      </Steps>

      <h3 id="ledger">Claim statuses</h3>
      <Table stack label="Claim ledger statuses">
        <thead>
          <tr>
            <th scope="col">Status</th>
            <th scope="col">Meaning</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["supported", "An outside record backs the claim."],
            ["contradicted", "An outside record contradicts the claim. Silence never counts as contradiction."],
            ["partially_corroborated", "Part of the claim matches a record; the rest stays unsettled."],
            ["conflicting_evidence", "Adequate sources disagree with each other."],
            ["cannot_verify", "No source can settle the claim; the ledger names what is missing."],
            ["not_checked", "The check was skipped, for example when the case credit budget was reached."],
          ].map(([status, meaning]) => (
            <tr key={status}>
              <th scope="row" className="mono">
                {status}
              </th>
              <td>{meaning}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h3 id="restart">Budgets and restarts</h3>
      <p>
        Runs are resumable steps in PostgreSQL. Workers claim a step with{" "}
        <code>SELECT … FOR UPDATE SKIP LOCKED</code> and a 60-second lease. If a worker dies, expired leases are
        reclaimed on restart, cached provider calls replay free, and the send-once rule still holds.
      </p>
      <p>
        Each case reserves from its credit budget before every paid call and logs every call to a cost ledger. If a
        provider’s response is lost, the cost is stored as unknown rather than zero.
      </p>
    </>
  );
}

/* ---------- Openlane ---------- */

export function OpenlaneOverview() {
  return (
    <>
      <p>
        It was my largest workstream in October 2026, with 579 commits on my{" "}
        <TextLink href="/now/#activity">commit timeline</TextLink>.
      </p>
    </>
  );
}
