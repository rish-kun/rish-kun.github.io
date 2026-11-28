import { Mark, Note, Table, TextLink } from "@/components/ui";
import {
  ClaimLineExhibit,
  NumbersExhibit,
  OpenlaneMonthExhibit,
  ResearchExhibit,
  SummarizersExhibit,
} from "../exhibits";
import { getExtra, numberLit } from "../extras";
import { Parts, Step, Steps } from "../parts";
import type { ProjectBody } from "./index";

/**
 * The six projects that are not flagships. Each exhibit is a sourced
 * number or a table from a public README. A private project has no
 * repository to quote, so its pane holds its sourced numbers and nothing
 * else.
 */

/** Points a number in the prose at its receipt: the n-th of `allNumbers` for that project. */
const N = ({ slug, n, children }: { slug: string; n: number; children: React.ReactNode }) => (
  <Mark to={numberLit(slug, n)}>{children}</Mark>
);

/* ---------- BITS fest backend ---------- */

const FEST = "bits-fest-backend";

export const fest: ProjectBody = {
  rows: {
    overview: {
      Prose: () => (
        <>
          <p>
            From April 2025 to May 2026 I built and ran the backend for Oasis and Apogee, BITS Pilani’s cultural and
            technical fests, through the Department of Visual Media. One Django backend covered registration,
            payments, QR entry, notifications and food ordering.
          </p>
          <p>
            <N slug={FEST} n={0}>
              ₹2 Cr+
            </N>{" "}
            in fest revenue and{" "}
            <N slug={FEST} n={1}>
              6,000+
            </N>{" "}
            participants went through it. The repositories are private, so this page describes the system without
            linking to it.
          </p>
        </>
      ),
      Pane: ({ project }) => <NumbersExhibit project={project} pick={[0, 1, 2]} id="numbers" />,
    },
    "how-it-works": {
      Prose: () => (
        <Parts
          label="Parts of the fest backend"
          rows={[
            {
              part: "Registration and payments",
              does: "Django. Handled ₹2 Cr+ in fest revenue and 6,000+ participants.",
            },
            {
              part: "Entry",
              does: (
                <>
                  A TOTP QR system that served{" "}
                  <N slug={FEST} n={3}>
                    50,000+ requests
                  </N>{" "}
                  across{" "}
                  <N slug={FEST} n={4}>
                    100+ events
                  </N>
                  .
                </>
              ),
            },
            {
              part: "Food ordering",
              does: "A real-time Firestore backend that processed 50,000+ orders.",
            },
            {
              part: "Notifications",
              does: (
                <>
                  <N slug={FEST} n={5}>
                    10,000+
                  </N>{" "}
                  transactional emails and dynamic FCM notifications, sent through Amazon SES and Celery queues.
                </>
              ),
            },
            {
              part: "Operations",
              does: "Dockerized services behind NGINX, with Cloudflare DDoS protection, rate limiting, and admin access only through an IP-restricted SSH tunnel.",
            },
            {
              part: "Observability",
              does: "Prometheus, Loki and Grafana for metrics and logs, Sentry for errors.",
            },
          ]}
        />
      ),
      Pane: ({ project }) => <NumbersExhibit project={project} pick={[3, 4, 5]} />,
    },
  },
};

/* ---------- University admin systems ---------- */

const ADMIN = "university-admin-systems";

export const admin: ProjectBody = {
  rows: {
    overview: {
      Prose: () => (
        <p>
          Alongside the fests I work on the systems BITS Pilani uses to run the campus. These are internal
          administrative and student-service platforms, so the code is private and this page stays at the level of
          what each one does.
        </p>
      ),
      Pane: ({ project }) => <NumbersExhibit project={project} id="numbers" />,
    },
    "how-it-works": {
      Prose: () => (
        <Parts
          label="University systems I work on"
          rows={[
            {
              part: "Hostel allocation",
              does: (
                <>
                  The official allocation for{" "}
                  <N slug={ADMIN} n={0}>
                    5,000+ students
                  </N>
                  , modelled as a capacity-constrained multiple-knapsack problem. Express.js APIs and MongoDB enforce
                  wing preferences and batch-specific occupancy rules.
                </>
              ),
            },
            {
              part: "Student Welfare Division portal",
              does: "A redesign I’m building now, with a React frontend and a Go API.",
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
      ),
    },
  },
};

/* ---------- Self-evolving agent harness ---------- */

export const harness: ProjectBody = {
  rows: {
    overview: {
      Prose: () => (
        <>
          <p>
            The harness is built around one question: when a change to an agent looks better, is it better than
            noise? It is domain-agnostic Python that runs an agent, lets a model propose a change to it, and keeps the
            change only when the improvement beats the noise it measured.
          </p>
          <p>
            The repository is private and I haven’t published results, so this page describes the design. My{" "}
            <TextLink href="/research/self-evolving-agent-harness/">working notes</TextLink> are in Research.
          </p>
        </>
      ),
      // No public repository and no results: the one thing to show is the notes entry on this site.
      Pane: ({ project }) => (
        <ResearchExhibit slug="self-evolving-agent-harness" footnote={getExtra(project.slug)?.noNumbers} />
      ),
    },
    "how-it-works": {
      Prose: () => (
        <>
          <Steps label="One iteration of the harness">
            <Step title="The kernel runs the agent">
              A fixed agent loop, the kernel, runs an ordered list of small plugins on each task.
            </Step>
            <Step title="A proposer suggests one change">
              A proposer model reads the earlier runs and proposes a single change. One at a time, so an effect can
              be attributed.
            </Step>
            <Step title="The gate compares against noise">
              The change is scored on paired tasks: the same task with the same seed. It stays only if it beats the
              noise measured from repeated baseline runs.
            </Step>
            <Step title="Plugins move often, the kernel rarely">
              Plugins can change every iteration. The kernel changes only after the plugin search plateaus, and under
              a higher bar.
            </Step>
          </Steps>

          <h3 id="boundaries">Three trust boundaries</h3>
          <Parts
            label="Trust boundaries in the harness"
            rows={[
              {
                part: "Host CLI",
                does: "Brokers every model and tool call over JSON lines. Network egress is allow-listed.",
              },
              { part: "Core", does: "Runs in its own sandbox." },
              { part: "Workers", does: "One sandboxed worker per task." },
            ]}
          />

          <h3 id="splits">Data the proposer never sees</h3>
          <p>
            Tasks are split into search, validation and test sets. The proposer never sees validation or test. Test
            runs only for the final report, and every look at it is logged.
          </p>

          <h3 id="domain-agnostic">A core that names no domain</h3>
          <p>
            The core never names a domain, tool, language or answer format, and a grep test enforces that. What the
            agent works on comes from swappable evaluator modules; a toy evaluator and a codegen evaluator ship with
            it. It runs against Claude or any OpenAI-compatible backend, including local Ollama or vLLM, and there is
            an offline demo on mock models.
          </p>
        </>
      ),
    },
  },
};

/* ---------- Hushnote ---------- */

const HUSH = "hushnote";

export const hushnote: ProjectBody = {
  rows: {
    overview: {
      Prose: () => (
        <>
          <p>
            Hushnote is a meeting notebook where the recording stays on the Mac. It records the audio the Mac is
            playing, so a call in any app can be captured without a virtual audio device, transcribes it on the
            device, and labels the speakers.
          </p>
          <p>
            Nothing leaves the machine unless you pick a cloud summarizer, and that is an explicit choice. It is a
            developer-signed prototype: capture quality in real call apps, long sessions and sleep and wake still
            need checking on actual Macs.
          </p>
        </>
      ),
      Pane: SummarizersExhibit,
    },
    "how-it-works": {
      Prose: () => (
        <>
          <p>Three pipelines run independently, over one store.</p>
          <Parts
            label="Hushnote pipelines"
            rows={[
              {
                part: "Capture",
                does: (
                  <>
                    An actor that records system audio through CoreAudio process taps. Audio is normalized to{" "}
                    <N slug={HUSH} n={0}>
                      48 kHz
                    </N>{" "}
                    mono LPCM and written to a CAF file as it arrives, so a crash still leaves a playable file. Each
                    attempt writes its own numbered take, because opening a file for writing truncates it.
                  </>
                ),
              },
              {
                part: "Speech",
                does: (
                  <>
                    WhisperKit,{" "}
                    <N slug={HUSH} n={1}>
                      twice
                    </N>
                    : a live streaming decoder during capture, then an accuracy-first pass over the whole file after
                    Stop that replaces every segment. FluidAudio then diarizes the recording and attributes speakers.
                  </>
                ),
              },
              {
                part: "Insight",
                does: (
                  <>
                    Summarizers behind one protocol: a managed local <code>llama-server</code>, or a cloud provider
                    if you choose one. A summary or answer claim that can’t be tied to a transcript segment is
                    rejected, not shown.
                  </>
                ),
              },
              {
                part: "Storage",
                does: <>GRDB over SQLite with numbered migrations. Transcript search is FTS5.</>,
              },
            ]}
          />
          <Note title="Why Summary waits for Stop">
            Summary and Ask aren’t available during live capture. The final pass is about to re-mint every segment
            identifier, and citations made against provisional text would all dangle.
          </Note>
        </>
      ),
      Pane: ({ project }) => <NumbersExhibit project={project} id="numbers" />,
    },
  },
};

/* ---------- DealProof ---------- */

const DEAL = "dealproof";

export const dealproof: ProjectBody = {
  rows: {
    overview: {
      Prose: () => (
        <>
          <p>
            DealProof does the first-pass screening of an acquisition or investment target: the research an analyst
            does by hand across company databases, registry lookups and the seller’s deck. I built it for ContextCon
            05.
          </p>
          <p>
            The design rule is that a wrong answer is worse than “cannot verify”. The model only extracts and drafts.
            Fixed rules decide, every fact links to a record, and a person approves the one email that leaves.
          </p>
        </>
      ),
      Pane: ClaimLineExhibit,
    },
    "how-it-works": {
      Prose: () => (
        <>
          <Steps label="How DealProof screens a company">
            <Step title="Confirm which company this is">
              Identity is <code>confirmed</code> only on a corroborating identifier such as a domain, a registry id
              or a founding year. A name match alone never confirms, and nothing is attached to a lookalike.
            </Step>
            <Step title="Check each claim against outside records">
              Seller claims are checked against live Crustdata and web sources. Each extracted value is compared with
              its source span before the rules use it.
            </Step>
            <Step title="Write the claim ledger">
              Every claim gets one status and the source link, exact passage and record date behind it. A claim no
              source can settle is <code>cannot_verify</code> and names the document that would settle it.
            </Step>
            <Step title="Let the rules decide">
              The disposition comes from deterministic policy rules, not from the model’s judgment.{" "}
              <N slug={DEAL} n={0}>
                About 770
              </N>{" "}
              pytest tests cover them.
            </Step>
            <Step title="Ask a person before anything is sent">
              The request to the seller is drafted as one email. A named, signed-in user approves one immutable
              revision, and it is sent at most once.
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
                ["contradicted", "An outside record says otherwise. Silence in a source never counts as this."],
                ["cannot_verify", "No source can settle it. The ledger names what is missing."],
                ["not_checked", "The check was skipped, for example because the case budget was reached."],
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
        </>
      ),
      Pane: ({ project }) => <NumbersExhibit project={project} id="numbers" />,
    },
    restart: {
      Prose: () => (
        <>
          <p>
            Runs are steps in PostgreSQL. Workers claim a step with <code>SELECT … FOR UPDATE SKIP LOCKED</code> and
            a{" "}
            <N slug={DEAL} n={3}>
              60-second
            </N>{" "}
            lease. If the process is killed, expired leases are reclaimed on restart, cached calls replay without
            charge, and the send-once rule still holds.
          </p>
          <p>
            Each case has a{" "}
            <N slug={DEAL} n={1}>
              credit budget
            </N>
            , reserved before every paid call, and every call is written to a cost ledger. If a provider’s response
            is lost, the cost is stored as unknown, not as zero.
          </p>
        </>
      ),
    },
  },
};

/* ---------- Openlane ---------- */

export const openlane: ProjectBody = {
  rows: {
    overview: {
      Prose: ({ project }) => (
        <>
          <p>Openlane matches candidates against live employer listings and filters on role eligibility.</p>
          <p>
            It is a solo project and the largest single workstream on my 2026 commit timeline, with{" "}
            <N slug={project.slug} n={0}>
              579 commits
            </N>{" "}
            in October 2026. The repository is private, so that is all I’ll say here for now. The{" "}
            <TextLink href="/now/#activity">commit timeline</TextLink> shows where it sits.
          </p>
        </>
      ),
      Pane: ({ project }) => <OpenlaneMonthExhibit project={project} id="numbers" />,
    },
  },
};
