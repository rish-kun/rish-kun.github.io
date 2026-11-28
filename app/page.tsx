import LazyScene from "@/components/LazyScene";
import { CacheStage, CrystalStill, MeterStill, TrackerStage } from "@/components/Flagships";
import Timeline from "@/components/Timeline";
import { EXPERIENCE, LINEUP, LINKS, SKILLS } from "@/lib/content";

const Arrow = () => (
  <svg className="chev" width="7" height="12" viewBox="0 0 7 12" aria-hidden>
    <path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Ext = () => (
  <svg className="ext" width="10" height="10" viewBox="0 0 10 10" aria-hidden>
    <path d="M3 1h6v6M9 1L1 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Fn({ n }: { n: number }) {
  return (
    <sup className="fn">
      <a href={`#fn-${n}`} id={`fnref-${n}`} aria-label={`Footnote ${n}`}>
        {n}
      </a>
    </sup>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="nav">
        <div className="nav-in">
          <a href="#top" className="nav-name">
            Rishit Verma
          </a>
          <nav aria-label="Sections">
            <a href="#semantic-cache" className="nav-hide">
              semantic-cache
            </a>
            <a href="#claude-tracker" className="nav-hide">
              claude-tracker
            </a>
            <a href="#lineup" className="nav-hide">
              Work
            </a>
            <a href="#about" className="nav-hide">
              About
            </a>
            <a href={LINKS.resume} className="nav-pill">
              Resume
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* ------------------------------- hero ------------------------------- */}
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero-stage">
            <LazyScene
              kind="hero"
              className="hero-scene"
              fallback={
                <div className="hero-stills">
                  <CrystalStill />
                  <MeterStill />
                </div>
              }
            />
            <div className="hero-copy wrap">
              <p className="eyebrow">Rishit Verma · CS at BITS Pilani, ’28</p>
              <h1 id="hero-title">
                I build systems
                <br /> you can verify.
              </h1>
              <p className="lede">
                Backends, the infrastructure they run on, and AI agents with guardrails and evals. Here are two of them,
                taken apart.
              </p>
            </div>
          </div>
          <div className="hero-products wrap">
            <a href="#semantic-cache" className="product">
              <span className="product-name">semantic-cache</span>
              <span className="product-line">A C++20 semantic cache that scans 100,000 vectors in 10.9&nbsp;ms.</span>
              <span className="more more-ice">
                Take it apart <Arrow />
              </span>
            </a>
            <a href="#claude-tracker" className="product">
              <span className="product-name">claude-tracker</span>
              <span className="product-line">Team Claude Code usage, where only the counts leave your machine.</span>
              <span className="more more-ember">
                Take it apart <Arrow />
              </span>
            </a>
          </div>
          <p className="now wrap">
            <span className="now-dot" aria-hidden />
            Right now I&rsquo;m exploring agentic engineering and MLOps, and running operations for APOGEE&nbsp;&rsquo;27.
          </p>
        </section>

        {/* --------------------------- semantic-cache --------------------------- */}
        <section className="flagship" id="semantic-cache" aria-labelledby="sc-title" data-accent="ice">
          <header className="fs-intro wrap">
            <p className="eyebrow">Flagship · 2026 · C++20</p>
            <h2 id="sc-title" className="fs-name">
              semantic-cache
            </h2>
            <p className="fs-tag">
              An in-memory semantic cache that sits in front of any OpenAI-compatible API, so a question asked twice is
              only paid for once.
            </p>
            <div className="fs-stats">
              <p>
                <b>10.9 ms</b>
                <span>
                  to scan 100,000 vectors
                  <Fn n={1} />
                </span>
              </p>
              <p>
                <b>2.99×</b>
                <span>over scalar, with NEON</span>
              </p>
              <p>
                <b>190</b>
                <span>labelled prompts in the eval</span>
              </p>
            </div>
            <p className="fs-links">
              <a className="more" href="https://github.com/rish-kun/semantic-cache" target="_blank" rel="noreferrer">
                Source on GitHub <Arrow />
              </a>
            </p>
          </header>

          <CacheStage />

          <div className="specs wrap" aria-labelledby="sc-specs">
            <h3 id="sc-specs" className="specs-title">
              Tech specs
            </h3>
            <dl>
              <div>
                <dt>Search</dt>
                <dd>
                  Exact match first, then a flat nearest-neighbour scan. 100,000 × 768-d in ~10.9 ms, ~26.3 GiB/s held
                  from 1,000 to 100,000 vectors.
                  <Fn n={1} />
                </dd>
              </div>
              <div>
                <dt>Kernels</dt>
                <dd>NEON and AVX2 dot products over one contiguous row-major store.</dd>
              </div>
              <div>
                <dt>Eviction</dt>
                <dd>
                  Greedy-Dual-Size, weighted by generation latency and token count, under a deterministic memory budget.
                  Removal is transactional across entry store, exact index, vector index and priority heap.
                </dd>
              </div>
              <div>
                <dt>Persistence</dt>
                <dd>Versioned little-endian binary snapshot, CRC-32. Temp file, flush and sync, atomic rename.</dd>
              </div>
              <div>
                <dt>Evaluation</dt>
                <dd>
                  Offline replay over 190 labelled prompts in 25 clusters, with 50 hard negatives like <q>sort a list in
                  Python</q> vs <q>sort a list in C++</q>. 15/10 split for calibration and held-out testing.
                  <Fn n={2} />
                </dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>C++20 · CMake · Python</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* --------------------------- claude-tracker --------------------------- */}
        <section className="flagship" id="claude-tracker" aria-labelledby="ct-title" data-accent="ember">
          <header className="fs-intro wrap">
            <p className="eyebrow">Flagship · 2026 · Rust · Go</p>
            <h2 id="ct-title" className="fs-name">
              claude-tracker
            </h2>
            <p className="fs-tag">
              Plan usage for a team sharing Claude subscriptions. It counts everything and reads nothing it
              doesn&rsquo;t need.
            </p>
            <div className="fs-stats">
              <p>
                <b>0</b>
                <span>prompts uploaded, by design</span>
              </p>
              <p>
                <b>4</b>
                <span>components tested on every push</span>
              </p>
              <p>
                <b>4</b>
                <span>release binaries, SHA-256</span>
              </p>
            </div>
            <p className="fs-links">
              <a className="more" href="https://claude-tracker-inky.vercel.app" target="_blank" rel="noreferrer">
                Live dashboard <Arrow />
              </a>
              <a className="more" href="https://github.com/rish-kun/claude-tracker" target="_blank" rel="noreferrer">
                Source on GitHub <Arrow />
              </a>
            </p>
          </header>

          <TrackerStage />

          <div className="specs wrap" aria-labelledby="ct-specs">
            <h3 id="ct-specs" className="specs-title">
              Tech specs
            </h3>
            <dl>
              <div>
                <dt>CLI</dt>
                <dd>
                  <code>cctrack</code>, in Rust. Parses local Claude Code transcripts and uploads token counts, model
                  usage, speed and session metadata only.
                </dd>
              </div>
              <div>
                <dt>Backend</dt>
                <dd>Go API on Neon Postgres. React + Vite dashboard.</dd>
              </div>
              <div>
                <dt>Access</dt>
                <dd>
                  Google OAuth limited to allowed Workspace domains or emails. A Claude Code plugin (hooks + skill) gates
                  sessions on login.
                </dd>
              </div>
              <div>
                <dt>Shared pools</dt>
                <dd>
                  CLIProxyAPI account pools, locally or over Tailscale. Per-device keys approved and revoked from the admin
                  dashboard.
                </dd>
              </div>
              <div>
                <dt>Release</dt>
                <dd>
                  CI runs Go tests against Postgres 17, <code>cargo test --locked</code>, Vitest and plugin tests. Four
                  macOS and Linux musl binaries with SHA-256 checksums.
                </dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>Rust · Go · PostgreSQL · TypeScript · React · GitHub Actions</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* ------------------------------- lineup ------------------------------- */}
        <section className="lineup wrap" id="lineup" aria-labelledby="lineup-title">
          <p className="eyebrow">Also built</p>
          <h2 id="lineup-title" className="section-title">
            The rest of the lineup.
          </h2>
          <ul className="lineup-grid">
            {LINEUP.map((p) => (
              <li key={p.name} className="card">
                {p.figure && (
                  <p className="card-figure">
                    <b>{p.figure.value}</b>
                    <span>{p.figure.label}</span>
                  </p>
                )}
                <h3 className="card-name">{p.name}</h3>
                <p className="card-line">{p.line}</p>
                <details className="card-more">
                  <summary>
                    How it works <Arrow />
                  </summary>
                  <p>{p.detail}</p>
                </details>
                <p className="card-foot">
                  <span className="card-stack">{p.stack.join(" · ")}</span>
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noreferrer" className="card-link">
                      {p.hrefLabel} <Ext />
                    </a>
                  ) : (
                    <span className="card-private">{p.privateNote}</span>
                  )}
                </p>
                <span className="card-year">{p.year}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ------------------------------ timeline ------------------------------ */}
        <section className="output wrap" id="output" aria-labelledby="output-title">
          <p className="eyebrow">Output</p>
          <h2 id="output-title" className="section-title">
            Every commit, month by month.
          </h2>
          <p className="section-sub">
            Across my public, private and organisation repositories, refreshed weekly from GitHub. Private work is grouped
            by theme, never named.
          </p>
          <Timeline />
          <p className="fine">
            Default-branch commits authored by rish-kun. GitHub&rsquo;s contributor stats skip repositories with more than
            10,000 commits.
          </p>
        </section>

        {/* ----------------------------- experience ----------------------------- */}
        <section className="exp wrap" id="experience" aria-labelledby="exp-title">
          <p className="eyebrow">Experience</p>
          <h2 id="exp-title" className="section-title">
            Where I&rsquo;ve shipped.
          </h2>
          <ol className="roles">
            {EXPERIENCE.map((r) => (
              <li key={r.title} className="role">
                <div className="role-meta">
                  <p className="role-dates">{r.dates}</p>
                  <p className="role-org">{r.org}</p>
                </div>
                <div className="role-body">
                  <h3>{r.title}</h3>
                  <p className="role-context">{r.context}</p>
                  <ul>
                    {r.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* -------------------------------- about -------------------------------- */}
        <section className="about wrap" id="about" aria-labelledby="about-title">
          <div className="about-grid">
            <div>
              <p className="eyebrow">About</p>
              <h2 id="about-title" className="section-title">
                Tokyo, then Pilani.
              </h2>
              <div className="about-text">
                <p>
                  I grew up in Tokyo, where my family still lives, and I&rsquo;m now studying computer science at BITS
                  Pilani (2024–2028). Most of my time goes to backend services, the deployment and observability around
                  them, and AI agents held in place by deterministic rules and offline evals.
                </p>
                <p>
                  On campus I run backend infrastructure for the cultural and tech fests through the Department of Visual
                  Media, and I work on the university&rsquo;s admin systems: hostel allocation, the Student Welfare
                  Division portal, ERP and complaints workflows. Right now I&rsquo;m exploring agentic engineering and
                  MLOps.
                </p>
                <p>
                  I like systems you can check from code and tests: explicit memory and cost budgets, checksummed
                  persistence, reproducible benchmarks, and hard-negative eval sets instead of claims nobody measured.
                </p>
                <p>
                  Away from a keyboard I run, lift, cook, plan trips in too much detail, dig for new music, and hunt for a
                  good deal.
                </p>
              </div>
            </div>
            <aside className="about-side">
              <img src="/avatar.jpeg" alt="Rishit Verma" width={160} height={160} className="avatar" />
              <dl className="skills">
                {SKILLS.map((s) => (
                  <div key={s.area}>
                    <dt>{s.area}</dt>
                    <dd>{s.items}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        {/* ------------------------------- contact ------------------------------- */}
        <section className="contact wrap" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="contact-title">
            Say hello.
          </h2>
          <p className="section-sub">For engineering roles, internships, or a good technical conversation.</p>
          <p className="contact-actions">
            <a className="btn" href={`mailto:${LINKS.email}`}>
              {LINKS.email}
            </a>
            <a className="btn btn-ghost" href={LINKS.resume}>
              Resume (PDF)
            </a>
          </p>
          <p className="contact-links">
            <a href={LINKS.github} target="_blank" rel="noreferrer">
              GitHub <Ext />
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <Ext />
            </a>
          </p>
        </section>
      </main>

      <footer className="foot wrap">
        <ol className="footnotes">
          <li id="fn-1">
            Measured on Apple Silicon, Release build, NEON kernel: 100,000 vectors of 768 dimensions scanned in 10,943 µs,
            2.99× the scalar kernel, holding ~26.3 GiB/s from 1,000 to 100,000 vectors. From the semantic-cache README.{" "}
            <a href="#fnref-1" aria-label="Back to text">
              ↩
            </a>
          </li>
          <li id="fn-2">
            None of the three local embedding models I tested met my bar of zero false hits at 20% recall yet, so I
            don&rsquo;t quote a hit rate.{" "}
            <a href="#fnref-2" aria-label="Back to text">
              ↩
            </a>
          </li>
          <li>The objects on this page are drawn live in WebGL from how each system works. Nothing here is a stock render.</li>
        </ol>
        <div className="foot-row">
          <p>Rishit Verma · BITS Pilani</p>
          <p className="foot-links">
            <a href={`mailto:${LINKS.email}`}>Email</a>
            <a href={LINKS.github}>GitHub</a>
            <a href={LINKS.linkedin}>LinkedIn</a>
            <a href={LINKS.resume}>Resume</a>
            <a href="/plain/">Plain text</a>
          </p>
        </div>
      </footer>
    </>
  );
}
