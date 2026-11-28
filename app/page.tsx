import InkStroke from "@/components/InkStroke";
import ShojiRecord from "@/components/ShojiRecord";
import WindowLight, { PilaniClock } from "@/components/WindowLight";
import Reveal from "@/components/Reveal";
import { CacheFigure, ScanFigure, TrackerFigure } from "@/components/Figures";

const LINKS = {
  github: "https://github.com/rish-kun",
  linkedin: "https://linkedin.com/in/rish-kun",
  email: "mailto:mail.rishit.verma@gmail.com",
  resume: "/resume.pdf",
};

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="ext">
      {children}
      <span aria-hidden className="ext-arrow">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function SectionHead({ jp, en, n, id }: { jp: string; en: string; n: string; id: string }) {
  return (
    <header className="shead">
      <span className="shead-n num">{n}</span>
      <h2 id={id} className="shead-title">
        <span className="shead-jp" lang="ja">{jp}</span>
        <span className="shead-en">{en}</span>
      </h2>
    </header>
  );
}

const ALSO: {
  n: string;
  title: string;
  year: string;
  text: string;
  materials: string;
  links?: { href: string; label: string }[];
}[] = [
  {
    n: "03",
    title: "BITS fest backend",
    year: "2025–26",
    text: "The Django backend for registration, payments, QR entry and food ordering at Oasis and Apogee: ₹2 Cr+ in revenue, 6,000+ participants, 50,000+ TOTP QR entry requests across 100+ events and 50,000+ real-time food orders. 10,000+ emails through SES and Celery.",
    materials: "Django · Celery · Firestore · Docker · NGINX · Prometheus · Loki · Grafana · Sentry",
  },
  {
    n: "04",
    title: "University admin systems",
    year: "2025–26",
    text: "BITS Pilani’s official hostel allocation for 5,000+ students, modelled as a capacity-constrained multiple-knapsack problem. Now the Student Welfare Division portal redesign, plus internal ERP and complaints workflows.",
    materials: "Go · Express.js · MongoDB · React · TypeScript",
  },
  {
    n: "05",
    title: "Self-evolving agent harness",
    year: "2026",
    text: "A fixed agent loop over small plugins. A proposer suggests one change at a time, and the change stays only if it beats measured noise on paired tasks. Three sandboxed trust boundaries; the proposer never sees validation or test data.",
    materials: "Python · sandboxing · evals",
  },
  {
    n: "06",
    title: "hushnote",
    year: "2026",
    text: "A local-first meeting notebook for Apple Silicon. CoreAudio process taps with no virtual device, two WhisperKit passes, on-device diarization, and summaries rejected if they can’t cite the transcript.",
    materials: "Swift · CoreAudio · WhisperKit · SQLite FTS5",
    links: [{ href: "https://github.com/rish-kun/hushnote", label: "Source" }],
  },
  {
    n: "07",
    title: "DealProof",
    year: "2026",
    text: "An acquisition-screening agent from ContextCon 05. Seller claims are checked into a cited ledger, a deterministic policy makes the final call, and no email goes out without a named human’s approval. About 770 tests.",
    materials: "Python · FastAPI · Next.js · PostgreSQL · Cloud Run",
    links: [
      { href: "https://github.com/rish-kun/contextcon", label: "Source" },
      { href: "https://dealproof-web-527967664479.asia-south1.run.app", label: "Live" },
    ],
  },
  {
    n: "08",
    title: "Openlane",
    year: "2026",
    text: "An eligibility-aware job and internship finder on live employer listings. A solo project, and 579 of my commits in October 2026.",
    materials: "Solo · private repository",
  },
];

const WORK = [
  {
    dates: "May – Jul 2026",
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    text: "Backend in a NestJS monorepo on a FHIR-compliant schema, and the integration that made the platform a UHI node on India’s ABDM network. Services in Docker on AWS EC2, frontend on Cloudflare Workers. I shipped 20+ screens by orchestrating coding agents held to the design system through skills and MCP.",
  },
  {
    dates: "May 2026 – now",
    role: "CoSTAAn, Head of Fest & Department",
    org: "Dept. of Visual Media, BITS Pilani",
    text: "Elected one of nine from 1,100+ batchmates to run APOGEE ’27, the fest’s 45th edition: 70+ student bodies, 6,000+ expected attendees, a ₹1.6 Cr+ budget, and a 50-person product and design team building the fests’ websites, portals and media.",
  },
  {
    dates: "Sep 2024 – now",
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    text: "A Redis Streams pipeline that runs live trading strategies from 5Swans, a Singapore quant firm. The club’s website, its recruitment platform (600+ applications) and an internal investing tracker. 7+ equity research theses for India’s oldest undergraduate investment fund.",
  },
];

export default function Home() {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Reveal />

      <div className="hero">
        <WindowLight />
        <nav className="nav wrap" aria-label="Primary">
          <a href="#top" className="nav-name">Rishit Verma</a>
          <ul className="nav-links">
            <li className="hide-s"><a href="#works">Works</a></li>
            <li className="hide-s"><a href="#record">Record</a></li>
            <li className="hide-s"><a href="#experience">Experience</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><Ext href={LINKS.resume}>Resume</Ext></li>
          </ul>
        </nav>

        <header id="top" className="hero-body wrap">
          <div className="hero-text">
            <h1 className="hero-meta">
              <span>Rishit Verma</span>
              <span className="dot" aria-hidden>·</span>
              <span>BITS Pilani, CS ’28</span>
              <span className="dot dot-2" aria-hidden>·</span>
              <PilaniClock />
            </h1>
            <p className="lead">
              I build backends, the infrastructure they run on, and AI agents with
              guardrails and evals.
            </p>
            <p className="hero-sub">
              Right now I&rsquo;m exploring agentic engineering and MLOps. Start with{" "}
              <a href="#tracker">claude-tracker</a> and{" "}
              <a href="#cache">semantic-cache</a>, or read the{" "}
              <a href="/plain/">plain version</a>.
            </p>
          </div>
          <p className="hero-tate" lang="ja">
            <span>東京で育ち、</span>
            <span>今はラージャスターンで暮らしています。</span>
          </p>
          <p className="hero-tate-gloss">
            Grew up in Tokyo; now living in Rajasthan.
          </p>
        </header>

        <div className="hero-stroke wrap">
          <InkStroke />
        </div>
      </div>

      <main id="main">
        {/* ─────────────── Works ─────────────── */}
        <section className="section wrap" aria-labelledby="works">
          <SectionHead n="01" jp="作品" en="Works" id="works" />
          <p className="section-intro rv">
            Two pieces I&rsquo;d show you first, with the numbers they actually
            produce. Both are public.
          </p>

          <article className="plate" id="tracker" aria-labelledby="tracker-title">
            <p className="plate-no">No. 01</p>
            <div className="plate-label">
              <h3 id="tracker-title" className="plate-title">claude-tracker</h3>
              <p className="plate-what">
                A usage ledger for a team that shares Claude subscriptions.
              </p>
              <dl className="plate-dl">
                <div><dt>Year</dt><dd className="num">2026</dd></div>
                <div><dt>Materials</dt><dd>Rust, Go, PostgreSQL, TypeScript, React, GitHub Actions</dd></div>
                <div><dt>Parts</dt><dd>CLI, API, dashboard, Claude Code plugin</dd></div>
              </dl>
              <p className="plate-links">
                <Ext href="https://github.com/rish-kun/claude-tracker">Source</Ext>
                <Ext href="https://claude-tracker-inky.vercel.app">Live dashboard</Ext>
              </p>
            </div>

            <div className="plate-body">
              <figure className="fig rv">
                <TrackerFigure />
                <figcaption>
                  <span className="fig-no">Fig. 1</span> The machine boundary.
                  Prompts, responses and file contents never cross it; only
                  counts do.
                </figcaption>
              </figure>

              <div className="note rv">
                <p className="note-label">Note</p>
                <p>
                  I built it for a team that shares Claude subscriptions. The CLI
                  is Rust so it can read Claude Code transcripts where they live,
                  on each laptop, and send only token counts, models, speed and
                  session metadata to a Go API on Postgres. Sign-in is Google
                  OAuth limited to allowed domains or emails, and devices are
                  approved and revoked from the admin dashboard.
                </p>
                <p>
                  The plugin is the part I like most: Claude Code won&rsquo;t start
                  work until you&rsquo;re logged in, and it uploads after every turn.
                  If your CLI is too old, the API answers <code>426 Upgrade
                  Required</code> and the CLI keeps your usage locally until you
                  update, so nothing is lost.
                </p>
              </div>

              <dl className="dims rv">
                <div><dt className="num">4</dt><dd>components, each tested in CI on every push: Go against Postgres 17, Rust, Vitest, the plugin</dd></div>
                <div><dt className="num">4</dt><dd>release binaries for macOS and Linux (musl), each with a SHA-256 checksum</dd></div>
                <div><dt className="num">0</dt><dd>prompts, responses or files leave the machine</dd></div>
              </dl>
            </div>
          </article>

          <article className="plate" id="cache" aria-labelledby="cache-title">
            <p className="plate-no">No. 02</p>
            <div className="plate-label">
              <h3 id="cache-title" className="plate-title">semantic-cache</h3>
              <p className="plate-what">
                An in-memory semantic cache in C++20, in front of an
                OpenAI-compatible API.
              </p>
              <dl className="plate-dl">
                <div><dt>Year</dt><dd className="num">2026</dd></div>
                <div><dt>Materials</dt><dd>C++20, NEON and AVX2 intrinsics, CMake, Python</dd></div>
                <div><dt>Binary</dt><dd><code>llmcache</code></dd></div>
              </dl>
              <p className="plate-links">
                <Ext href="https://github.com/rish-kun/semantic-cache">Source</Ext>
              </p>
            </div>

            <div className="plate-body">
              <figure className="fig rv">
                <CacheFigure />
                <figcaption>
                  <span className="fig-no">Fig. 2</span> One lookup, top to
                  bottom. Most of the engineering is in step 4.
                </figcaption>
              </figure>

              <dl className="dims dims--big rv">
                <div><dt className="num">10.9<small> ms</small></dt><dd>to scan 100,000 vectors of 768 floats (Apple Silicon, Release, NEON)</dd></div>
                <div><dt className="num">2.99<small>×</small></dt><dd>faster than the scalar loop</dd></div>
                <div><dt className="num">26.3<small> GiB/s</small></dt><dd>held from 1,000 to 100,000 vectors</dd></div>
              </dl>

              <figure className="fig rv">
                <ScanFigure />
                <figcaption>
                  <span className="fig-no">Fig. 3</span> Same scan, same data.
                  The store is one row-major <code>std::vector&lt;float&gt;</code>,
                  not one heap allocation per entry, so the kernel streams memory
                  instead of chasing pointers.
                </figcaption>
              </figure>

              <div className="note rv">
                <p className="note-label">Note</p>
                <p>
                  Eviction is Greedy-Dual-Size, weighted by how long an answer
                  took to generate and how many tokens it cost, under a
                  deterministic memory budget. An evicted entry leaves the entry
                  store, exact index, vector index and heap together or not at
                  all. Snapshots are versioned, little-endian and CRC-32
                  checksummed, written to a temp file, synced and renamed into
                  place. A corrupt snapshot is left alone, never overwritten.
                </p>
                <p>
                  I&rsquo;m stricter about the eval than the speed. 190 labelled
                  prompts in 25 clusters, 50 of them hard negatives. None of the
                  three local embedding models I tried met my bar of zero false
                  hits at 20% recall, so I quote the search numbers here, not a
                  hit rate.
                </p>
              </div>

              <figure className="exhibit rv" aria-label="A hard negative: two prompts that must not match">
                <p>sort a list in Python</p>
                <p className="exhibit-ne" aria-hidden>≠</p>
                <p>sort a list in C++</p>
                <figcaption>
                  <span className="fig-no">Fig. 4</span> A hard negative. Close
                  in embedding space, wrong answer if served.
                </figcaption>
              </figure>
            </div>
          </article>
        </section>

        {/* ─────────────── Also built ─────────────── */}
        <section className="section section--tight wrap" aria-labelledby="also">
          <SectionHead n="02" jp="ほかの仕事" en="Also built" id="also" />
          <ol className="index">
            {ALSO.map((p) => (
              <li key={p.n} className="index-row rv">
                <span className="index-no num">{p.n}</span>
                <div className="index-main">
                  <h3 className="index-title">
                    {p.title}
                    <span className="index-year num">{p.year}</span>
                  </h3>
                  <p className="index-text">{p.text}</p>
                  <p className="index-materials">{p.materials}</p>
                </div>
                <p className="index-links">
                  {p.links ? (
                    p.links.map((l) => (
                      <Ext key={l.href} href={l.href}>{l.label}</Ext>
                    ))
                  ) : (
                    <span className="muted">Private</span>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* ─────────────── Record ─────────────── */}
        <section className="section wrap" aria-labelledby="record">
          <SectionHead n="03" jp="記録" en="Record" id="record" />
          <p className="section-intro rv">
            Each pane is a month. The light that comes through is how many
            commits I made, stacked by project.
          </p>
          <ShojiRecord />
        </section>

        {/* ─────────────── Experience ─────────────── */}
        <section className="section wrap" aria-labelledby="experience">
          <SectionHead n="04" jp="経歴" en="Experience" id="experience" />
          <ol className="work">
            {WORK.map((w) => (
              <li key={w.role} className="work-row rv">
                <p className="work-dates num">{w.dates}</p>
                <div>
                  <h3 className="work-role">{w.role}</h3>
                  <p className="work-org">{w.org}</p>
                  <p className="work-text">{w.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ─────────────── About ─────────────── */}
        <section className="section wrap" aria-labelledby="about">
          <SectionHead n="05" jp="自己紹介" en="About" id="about" />
          <div className="about">
            <div className="about-text rv">
              <p className="about-lead">
                I grew up in Tokyo, where my family still lives, and I now study
                computer science at BITS Pilani in Rajasthan.
              </p>
              <p>
                I like systems I can check: explicit memory and cost budgets,
                checksummed persistence, reproducible benchmarks, and
                hard-negative evals instead of unmeasured claims. At university I
                run the backends for the fests through the Department of Visual
                Media and build the campus&rsquo;s admin systems. Right now
                I&rsquo;m exploring agentic engineering and MLOps.
              </p>
              <p>
                Away from the keyboard: running and the gym, cooking, planning
                trips, finding new music, and hunting down deals on gadgets and
                clothes.
              </p>
            </div>

            <aside className="about-side rv" aria-label="Places and tools">
              <div className="places">
                <div>
                  <p className="place-jp" lang="ja">東京</p>
                  <p className="place-en">Tokyo</p>
                  <p className="place-co num">35.68° N, 139.69° E</p>
                </div>
                <span className="places-line" aria-hidden />
                <div>
                  <p className="place-jp" lang="ja">ピラニ</p>
                  <p className="place-en">Pilani, Rajasthan</p>
                  <p className="place-co num">28.37° N, 75.60° E</p>
                </div>
              </div>
              <dl className="tools">
                <div><dt>Languages</dt><dd>C++, Python, TypeScript, Go, Rust, Swift, SQL, Java</dd></div>
                <div><dt>Backend</dt><dd>Django, NestJS, Express, FastAPI, Node.js, React, Next.js</dd></div>
                <div><dt>Data</dt><dd>PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery</dd></div>
                <div><dt>Infrastructure</dt><dd>Docker, AWS, Cloudflare Workers, Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry</dd></div>
              </dl>
            </aside>
          </div>
        </section>

        {/* ─────────────── Contact ─────────────── */}
        <section className="section section--contact wrap" aria-labelledby="contact">
          <SectionHead n="06" jp="連絡先" en="Contact" id="contact" />
          <div className="contact rv">
            <p className="contact-line">
              Email is best, for engineering roles or a technical conversation.
            </p>
            <a className="contact-mail" href={LINKS.email}>
              mail.rishit.verma@gmail.com
            </a>
            <ul className="contact-links">
              <li><Ext href={LINKS.github}>GitHub</Ext></li>
              <li><Ext href={LINKS.linkedin}>LinkedIn</Ext></li>
              <li><Ext href={LINKS.resume}>Resume (PDF)</Ext></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <p className="footer-ma">
          <span lang="ja" className="footer-ma-jp">間</span>
          <span>
            <i>Ma</i> — the interval between things. I left plenty of it on
            purpose. The light at the top of the page follows the hour in Pilani.
          </span>
        </p>
        <p className="footer-meta">
          <span>© 2026 Rishit Verma</span>
          <a href="/plain/">Plain version</a>
          <a href="#top">Back to top</a>
        </p>
      </footer>
    </>
  );
}
