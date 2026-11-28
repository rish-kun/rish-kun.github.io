import Chrome from "@/components/Chrome";
import CommitRibbon from "@/components/CommitRibbon";
import CacheScrub from "@/components/CacheScrub";
import TrackerFlow from "@/components/TrackerFlow";

const GITHUB = "https://github.com/rish-kun";
const LINKEDIN = "https://linkedin.com/in/rish-kun";
const EMAIL = "mail.rishit.verma@gmail.com";

/** Headline, split into words so each one can rise on load. */
function Rise({ text, from = 0, serif = false }: { text: string; from?: number; serif?: boolean }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span className="rise">
            <span className={serif ? "serif" : undefined} style={{ ["--i" as string]: from + i }}>
              {w}
            </span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

const ALSO: {
  name: string;
  year: string;
  sum: string;
  points: string[];
  stack: string;
  links?: { label: string; href: string }[];
}[] = [
  {
    name: "BITS fest backend",
    year: "2025–26",
    sum: "The Django backend behind registration, payments, QR entry, notifications and food ordering for Oasis and APOGEE.",
    points: [
      "Handled ₹2 Cr+ in fest revenue and 6,000+ participants, a TOTP QR entry system serving 50,000+ requests across 100+ events, and a real-time Firestore food-ordering backend that processed 50,000+ orders.",
      "Automated 10,000+ transactional emails and dynamic FCM notifications through Amazon SES and Celery queues.",
      "Ran as Dockerized services behind NGINX with Cloudflare DDoS protection, rate limiting, IP-restricted SSH-tunnelled admin access, and Prometheus, Loki, Grafana and Sentry watching it.",
    ],
    stack: "Django · Python · Docker · NGINX · Celery · Firestore · Prometheus · Grafana · Loki",
  },
  {
    name: "University admin systems",
    year: "2025–26",
    sum: "Internal administrative and student-service platforms for BITS Pilani campus operations.",
    points: [
      "I modelled the official hostel allocation for 5,000+ students as a capacity-constrained multiple-knapsack problem, with Express.js APIs and MongoDB enforcing wing preferences and batch-specific occupancy rules.",
      "I'm building the Student Welfare Division portal redesign with a React frontend and a Go API, alongside a student services ERP and a complaints workflow.",
    ],
    stack: "Go · Express.js · MongoDB · React · TypeScript",
  },
  {
    name: "Self-evolving agent harness",
    year: "2026",
    sum: "A domain-agnostic Python harness that iterates on an agent's plugins and loop against paired, noise-gated evals in isolated sandboxes.",
    points: [
      "A fixed agent loop, the kernel, runs an ordered list of small plugins while a proposer model reads prior runs and suggests one change at a time. A gate keeps a change only if it beats measured noise on paired tasks: same task, same seed.",
      "A grep test keeps the core from ever naming a domain, tool, language or answer format. Task semantics live in swappable evaluator modules.",
      "Trust is split across a host CLI, a sandboxed core, and one sandboxed worker per task. The host brokers model and tool calls over JSON lines with allow-listed egress.",
      "Data is split into search, validation and test. The proposer never sees validation or test, and every look at test is logged.",
    ],
    stack: "Python · Sandboxing · AI agents · Evals",
  },
  {
    name: "Hushnote",
    year: "2026",
    sum: "A local-first meeting notebook for Apple Silicon Macs: records system audio, transcribes and diarizes on-device, and checks every summary claim against the transcript.",
    points: [
      "Captures system audio through CoreAudio process taps with no virtual audio device, writing 48 kHz mono LPCM incrementally to numbered CAF takes so a crash never leaves a zero-byte recording.",
      "Two WhisperKit passes, live during capture and accuracy-first after Stop, with speakers attributed by FluidAudio and transcripts indexed in SQLite (GRDB + FTS5).",
      "Local llama-server or optional cloud providers sit behind one summarizer protocol, and any summary or Q&A claim that cannot cite a transcript segment is rejected.",
    ],
    stack: "Swift · CoreAudio · WhisperKit · SQLite (GRDB / FTS5) · macOS",
    links: [{ label: "GitHub", href: `${GITHUB}/hushnote` }],
  },
  {
    name: "DealProof",
    year: "2026",
    sum: "An acquisition-target screening agent, built for ContextCon 05, that verifies seller claims against external records and gates outreach on human approval.",
    points: [
      "Confirms legal entity identity on corroborating identifiers before attaching records, then evaluates seller claims against live Crustdata and web sources into a cited claim ledger: supported, contradicted, cannot verify, not checked.",
      "The final disposition comes from deterministic policy rules, not LLM judgment, backed by about 770 pytest tests.",
      "Resumable PostgreSQL step workers (SELECT … FOR UPDATE SKIP LOCKED with 60s leases), per-case credit budgets in a cost ledger, and named approval for immutable, send-once emails.",
    ],
    stack: "Python · FastAPI · Next.js · TypeScript · PostgreSQL · Cloud Run",
    links: [
      { label: "GitHub", href: `${GITHUB}/contextcon` },
      { label: "Live app", href: "https://dealproof-web-527967664479.asia-south1.run.app" },
    ],
  },
  {
    name: "Openlane",
    year: "2026",
    sum: "An eligibility-aware job and internship finder backed by live employer inventories.",
    points: [
      "A solo project, and the tallest bar on my commit timeline: 579 commits in October 2026. It matches candidates against live employer listings while filtering on role eligibility.",
    ],
    stack: "Solo project",
  },
];

const ROLES = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    when: "May – Jul 2026",
    text: "I built the backend of an AI-powered hospital management platform inside a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated it as a Unified Health Interface node on India's ABDM network. Services ran in Docker on AWS EC2 with the frontend on Cloudflare Workers, and I shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
  },
  {
    role: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani · APOGEE '27",
    when: "May 2026 – now",
    text: "I was elected one of nine CoSTAA members from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE's 45th edition: 6,000+ expected attendees and a ₹1.6 Cr+ budget. I lead a 50-member product and design team that ships the websites, portals and media for BITS Pilani's fests.",
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    when: "Sep 2024 – now",
    text: "At India's oldest undergraduate investment fund I integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline that deploys live trading strategies. I also built the club's website, its recruitment platform (4,000+ views, 600+ applications) and an internal investing tracker, and wrote 7+ equity research theses.",
  },
];

const SKILLS = [
  ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
  ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
  ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
  [
    "Infrastructure",
    "Docker, AWS (EC2, SES), Cloudflare Workers, Google Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry",
  ],
];

export default function Home() {
  return (
    <>
      <a href="#work" className="skip">
        Skip to work
      </a>
      <Chrome />

      <main id="top">
        {/* ───────── Hero ───────── */}
        <div className="wrap hero">
          <div className="hero-top">
            <h1 className="display">
              <Rise text="I build backends, the infrastructure they run on, and AI agents" />
              <Rise text="with guardrails and evals." from={11} serif />
            </h1>
            <p className="lead hero-sub fade-in" style={{ ["--d" as string]: "420ms" }}>
              I grew up in Tokyo and study at BITS Pilani. Lately that has meant a Claude Code usage tracker in Rust
              and Go, a semantic cache in C++20, and the backends our fests run on. Right now I&rsquo;m exploring
              agentic engineering and MLOps.
            </p>
            <div className="hero-cta fade-in" style={{ ["--d" as string]: "520ms" }}>
              <a href="#work" className="btn">
                See the work <span className="arrow down" aria-hidden>↓</span>
              </a>
              <a href="/resume.pdf" className="btn ghost">
                Résumé
              </a>
              <a href={GITHUB} className="link quiet">
                GitHub
              </a>
              <a href={LINKEDIN} className="link quiet">
                LinkedIn
              </a>
              <a href={`mailto:${EMAIL}`} className="link quiet">
                Email
              </a>
            </div>
          </div>
          <CommitRibbon />
        </div>

        {/* ───────── 01 semantic-cache ───────── */}
        <section id="work" className="section" aria-labelledby="sc-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>01</b> · Flagship · 2026
                </span>
                <span>C++20 · SIMD (NEON / AVX2) · CMake · Python</span>
              </p>
              <h2 id="sc-title" className="wordmark reveal">
                semantic<span className="serif">-cache</span>
              </h2>
              <p className="lead reveal" style={{ ["--d" as string]: "80ms" }}>
                An in-memory cache I wrote in C++20 that sits in front of an OpenAI-compatible LLM API. It answers
                repeated questions without calling the model, and it is careful about what counts as a repeat.
                Follow one request through it.
              </p>
            </div>
          </div>

          <CacheScrub />

          <div className="wrap">
            <div className="specs">
              <div className="spec reveal">
                <span className="n">
                  10.9<small>ms</small>
                </span>
                <h3 className="h3">100,000 × 768-d, scanned flat</h3>
                <p className="body">
                  On Apple Silicon with NEON, Release build. It holds about 26.3 GiB/s from 1,000 to 100,000 vectors.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "60ms" }}>
                <span className="n">2.99×</span>
                <h3 className="h3">Over the scalar loop</h3>
                <p className="body">
                  One contiguous row-major <span className="mono">std::vector&lt;float&gt;</span>, with NEON and AVX2
                  dot-product kernels.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "120ms" }}>
                <span className="n">
                  190<small>prompts</small>
                </span>
                <h3 className="h3">An eval before a claim</h3>
                <p className="body">
                  25 clusters and 50 hard negatives, replayed offline across local embedding models.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "180ms" }}>
                <span className="n">CRC-32</span>
                <h3 className="h3">Snapshots that can be trusted</h3>
                <p className="body">
                  Versioned, little-endian, written by temp file and atomic rename. Eviction is transactional across
                  every index.
                </p>
              </div>
            </div>
            <div className="proj-foot reveal">
              <span className="label">Exact index → flat SIMD scan → GDS eviction → checksummed snapshot</span>
              <div className="links">
                <a href={`${GITHUB}/semantic-cache`} className="link">
                  Read the source<span className="arrow" aria-hidden>↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── 02 claude-tracker ───────── */}
        <section className="section" aria-labelledby="ct-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>02</b> · Flagship · 2026
                </span>
                <span>Rust · Go · PostgreSQL · TypeScript · React · GitHub Actions</span>
              </p>
              <h2 id="ct-title" className="wordmark reveal">
                claude<span className="serif">-tracker</span>
              </h2>
              <p className="lead reveal" style={{ ["--d" as string]: "80ms" }}>
                My team shares Claude subscriptions, and nobody could see who was using what. So I built the tracker:
                a Rust CLI, a Go API on Postgres, a React dashboard and a Claude Code plugin. The rule I started
                from is that only the counts leave the machine.
              </p>
            </div>

            <TrackerFlow />

            <div className="specs">
              <div className="spec reveal">
                <span className="n">
                  0<small>prompts uploaded</small>
                </span>
                <h3 className="h3">Parsed where it was written</h3>
                <p className="body">
                  <span className="mono">cctrack</span> reads Claude Code session transcripts locally. Prompts,
                  responses and file contents never leave.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "60ms" }}>
                <span className="n">
                  1<small>gate</small>
                </span>
                <h3 className="h3">A plugin that holds the door</h3>
                <p className="body">
                  Hooks and a skill gate session work on an active login, restricted to our Workspace domains, and
                  upload usage after every turn.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "120ms" }}>
                <span className="n">
                  4<small>targets</small>
                </span>
                <h3 className="h3">Checksummed releases</h3>
                <p className="body">
                  macOS and Linux musl binaries with SHA-256 checksums. CI tests all four components on every push.
                </p>
              </div>
              <div className="spec reveal" style={{ ["--d" as string]: "180ms" }}>
                <span className="n">426</span>
                <h3 className="h3">Old CLIs wait, they don&rsquo;t lie</h3>
                <p className="body">
                  An outdated CLI gets <span className="mono">Upgrade Required</span> and holds its usage locally
                  until it is updated. Device keys are approved and revoked from the admin dashboard.
                </p>
              </div>
            </div>
            <div className="proj-foot reveal">
              <span className="label">Rust CLI → Go API → Neon Postgres → React dashboard</span>
              <div className="links">
                <a href={`${GITHUB}/claude-tracker`} className="link">
                  Read the source<span className="arrow" aria-hidden>↗</span>
                </a>
                <a href="https://claude-tracker-inky.vercel.app" className="link">
                  Live dashboard<span className="arrow" aria-hidden>↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Also built ───────── */}
        <section className="section" aria-labelledby="also-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>03</b> · Also built
                </span>
                <span>Six more, some of them private</span>
              </p>
              <h2 id="also-title" className="h2 reveal">
                The rest of the <span className="serif">shelf.</span>
              </h2>
            </div>
            <div className="index reveal">
              {ALSO.map((p) => (
                <details key={p.name}>
                  <summary>
                    <span className="name">{p.name}</span>
                    <span className="sum">{p.sum}</span>
                    <span className="yr label">{p.year}</span>
                    <span className="plus" aria-hidden />
                  </summary>
                  <div className="index-body">
                    <div>
                      <ul>
                        {p.points.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <div className="index-meta">
                        <span className="label">{p.stack}</span>
                        {p.links ? (
                          p.links.map((l) => (
                            <a key={l.href} href={l.href} className="link" style={{ fontSize: "0.9375rem" }}>
                              {l.label}
                              <span className="arrow" aria-hidden>↗</span>
                            </a>
                          ))
                        ) : (
                          <span className="label">Private, no public link</span>
                        )}
                      </div>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Experience ───────── */}
        <section className="section" aria-labelledby="exp-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>04</b> · Experience
                </span>
              </p>
              <h2 id="exp-title" className="h2 reveal">
                Where I&rsquo;ve been <span className="serif">useful.</span>
              </h2>
            </div>
            <div className="rows">
              {ROLES.map((r) => (
                <div key={r.role} className="row reveal">
                  <div>
                    <div className="role">{r.role}</div>
                    <span className="label">
                      {r.org} · {r.when}
                    </span>
                  </div>
                  <p className="body">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── About ───────── */}
        <section id="about" className="section" aria-labelledby="about-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>05</b> · About
                </span>
              </p>
              <h2 id="about-title" className="h2 reveal">
                Tokyo, then <span className="serif">Pilani.</span>
              </h2>
            </div>
            <div className="about">
              <div className="reveal">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/avatar.jpeg" alt="Rishit Verma" className="portrait" width={88} height={88} loading="lazy" />
                <ul className="places label">
                  <li>
                    <span>Home</span>
                    <b>Tokyo, Japan</b>
                  </li>
                  <li>
                    <span>Now</span>
                    <b>BITS Pilani, Rajasthan</b>
                  </li>
                  <li>
                    <span>Degree</span>
                    <b>B.E. Computer Science, 2024–2028</b>
                  </li>
                </ul>
              </div>
              <div className="about-prose reveal" style={{ ["--d" as string]: "80ms" }}>
                <p>
                  I grew up in <strong>Tokyo</strong>, where my family still lives, and moved to Rajasthan to study
                  computer science at <strong>BITS Pilani</strong>.
                </p>
                <p>
                  On campus I run backend infrastructure for our cultural and technical fests through the Department
                  of Visual Media, and I work on the university&rsquo;s own systems: the hostel allocation portal,
                  the student welfare portal, an ERP and a complaints workflow. This year I&rsquo;m a CoSTAAn for
                  APOGEE &rsquo;27, and I&rsquo;m a senior analyst at the Wall Street Club.
                </p>
                <p>
                  I like systems I can verify from code and tests: explicit memory and cost budgets, checksummed
                  persistence, reproducible benchmarks, and hard-negative eval sets instead of unmeasured claims.{" "}
                  <strong>Right now I&rsquo;m exploring agentic engineering and MLOps.</strong>
                </p>
                <p>
                  Away from the keyboard I run and lift, cook, plan trips in more detail than I need to, dig for new
                  music, and hunt for deals on gadgets and clothes.
                </p>
              </div>
              <div className="skills reveal">
                {SKILLS.map(([k, v]) => (
                  <div key={k}>
                    <span className="label">
                      <b>{k}</b>
                    </span>
                    <p>{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Contact ───────── */}
        <section id="contact" className="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <hr className="rule" />
            <div className="sec-head">
              <p className="label reveal">
                <span>
                  <b>06</b> · Contact
                </span>
              </p>
              <h2 id="contact-title" className="h2 reveal">
                Write to me about engineering roles, or anything <span className="serif">technical.</span>
              </h2>
            </div>
            <a href={`mailto:${EMAIL}`} className="mail reveal">
              {EMAIL}
            </a>
            <footer className="footer label">
              <span>Rishit Verma · BITS Pilani</span>
              <nav aria-label="Elsewhere">
                <a href={GITHUB}>GitHub</a>
                <a href={LINKEDIN}>LinkedIn</a>
                <a href="/resume.pdf">Résumé</a>
                <a href="#top">Back to top ↑</a>
              </nav>
            </footer>
          </div>
        </section>
      </main>
    </>
  );
}
