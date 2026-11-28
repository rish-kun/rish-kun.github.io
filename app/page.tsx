import { BOOKS, EDITIONS, TOTAL_COMMITS, fmt } from "@/lib/books";
import { PressProvider } from "@/components/press/PressContext";
import Stage from "@/components/press/Stage";
import Reader from "@/components/press/Reader";
import { Spread } from "@/components/press/Spread";
import PrintingHistory from "@/components/press/PrintingHistory";
import { ReadButton } from "@/components/press/ReadButton";

const EXPERIENCE = [
  {
    role: "Software Engineering Intern",
    org: "Vitalize Healthcare",
    when: "May – Jul 2026",
    what: "An AI-powered hospital management platform.",
    points: [
      "Built the backend in a NestJS TypeScript monorepo on a FHIR-compliant schema, and integrated the platform as a Unified Health Interface node on India’s ABDM network.",
      "Containerized backend services with Docker on AWS EC2; deployed the frontend on Cloudflare Workers.",
      "Shipped 20+ frontend screens by orchestrating coding agents that enforced the design system through skills and MCP.",
    ],
  },
  {
    role: "CoSTAAn, Dept. of Visual Media",
    org: "BITS Pilani",
    when: "May 2026 – now",
    what: "The apex student body running APOGEE ’27, the university’s technical fest.",
    points: [
      "Elected 1 of 9 from 1,100+ batchmates to coordinate 70+ student bodies for APOGEE’s 45th edition.",
      "Directing planning for 6,000+ expected attendees and a ₹1.6 Cr+ budget.",
      "Leading a 50-member product and design team building the fests’ websites, portals and media.",
    ],
  },
  {
    role: "Senior Analyst",
    org: "The Wall Street Club, BITS Pilani",
    when: "Sep 2024 – now",
    what: "India’s oldest undergraduate investment fund.",
    points: [
      "Integrated 5Swans, a Singapore-based quant firm, through a Redis Streams pipeline that deploys live trading strategies.",
      "Built the club’s website, its recruitment platform (4,000+ views, 600+ applications) and an internal investing tracker.",
      "Wrote 7+ equity research and valuation theses.",
    ],
  },
];

const TOOLS: [string, string][] = [
  ["Languages", "C++, Python, TypeScript, Go, Rust, Swift, SQL, Java"],
  ["Backend & web", "Django, NestJS, Express.js, FastAPI, Node.js, React, Next.js"],
  ["Data & queues", "PostgreSQL, Redis, MongoDB, SQLite, Firestore, Celery"],
  ["Infrastructure", "Docker, AWS (EC2, SES), Cloudflare Workers, Cloud Run, NGINX, GitHub Actions, Prometheus, Grafana, Loki, Sentry"],
];

const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="i">
    <path d="M5.5 10.5 10.5 5.5M6 5.5h4.5V10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Home() {
  const flagships = BOOKS.filter((b) => b.flagship);
  return (
    <PressProvider>
      <a className="skip" href="#catalogue">
        Skip to the plain index
      </a>
      <header className="mast wrap">
        <a className="wordmark" href="#top" aria-label="press.rishit, home">
          <span className="wm-press">press.</span>
          <span className="wm-name">rishit</span>
        </a>
        <nav className="mast-nav" aria-label="Sections">
          <a href="#chapters">Chapters</a>
          <a href="#catalogue">Catalogue</a>
          <a href="#history">Printing history</a>
          <a href="#author">Author</a>
          <a href="/resume.pdf" className="mast-cta">
            Résumé
            <span className="sr-only"> (PDF)</span>
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero wrap" id="shelf" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Rishit Verma · BITS Pilani, CS ’28</p>
            <h1 id="hero-title" className="hero-title">
              I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
            </h1>
            <p className="hero-sub">
              Each project here is bound as a book, with its own cover, typeface and printing history. Take one off the shelf.
            </p>
          </div>
          <noscript>
            <p className="noscript">
              The shelf needs JavaScript. Every volume is listed in the <a href="#catalogue">catalogue</a> below.
            </p>
            <style>{`.scene{display:none}`}</style>
          </noscript>
          <Stage />
        </section>

        <section className="section wrap" id="chapters" aria-labelledby="chapters-title">
          <header className="sec-head">
            <p className="sec-k">From the catalogue</p>
            <h2 id="chapters-title" className="sec-title">Two chapters to start with</h2>
            <p className="sec-dek">
              If you only read two, read these. One is about not looking at data; the other is about looking at a hundred thousand vectors very
              quickly.
            </p>
          </header>
          {flagships.map((b) => (
            <Spread key={b.slug} b={b} />
          ))}
        </section>

        <section className="section wrap" id="catalogue" aria-labelledby="catalogue-title">
          <header className="sec-head">
            <p className="sec-k">The plain index</p>
            <h2 id="catalogue-title" className="sec-title">Catalogue</h2>
            <p className="sec-dek">Every volume, without the theatre. Private repositories have no link, only a chapter.</p>
          </header>
          <ol className="cat">
            {BOOKS.map((b) => {
              const e = EDITIONS[b.slug];
              return (
                <li key={b.slug} className="cat-item" style={{ ["--cv" as string]: b.palette.cover }}>
                  <span className="cat-no">{b.roman}</span>
                  <div className="cat-main">
                    <p className="cat-line">
                      <span className="cat-title" style={{ fontFamily: b.face }} data-slug={b.slug}>
                        {b.title}
                      </span>
                      <span className="cat-sub">{b.subtitle}</span>
                      <span className="cat-dots" aria-hidden="true" />
                      <span className="cat-year tnum">{fmt(e.commits)}</span>
                    </p>
                    <p className="cat-blurb">{b.blurb}</p>
                    <p className="cat-links">
                      <ReadButton slug={b.slug} className="link-btn">
                        Read the chapter
                      </ReadButton>
                      {b.links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                          {l.label}
                          <Arrow />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ))}
                      {b.isPrivate && <span className="cat-private">Private repository</span>}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="cat-note">Numbers on the right are commits; spine thickness on the shelf is 12 mm of board plus their square root.</p>
        </section>

        <section className="section wrap" id="history" aria-labelledby="history-title">
          <header className="sec-head">
            <p className="sec-k">Printing history</p>
            <h2 id="history-title" className="sec-title">Every month, bound</h2>
            <p className="sec-dek">
              Each spine is a month of commits across my public, private and organisation repositories. Select one to see what went into it.
            </p>
          </header>
          <PrintingHistory />
        </section>

        <section className="section wrap" id="author" aria-labelledby="author-title">
          <div className="flap">
            <figure className="flap-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/avatar.jpeg" alt="Rishit Verma, smiling, in sunglasses and a navy pullover, outdoors." width={1064} height={1186} loading="lazy" decoding="async" />
              <figcaption>Author photograph</figcaption>
            </figure>
            <div className="flap-copy">
              <p className="sec-k">About the author</p>
              <h2 id="author-title" className="sec-title">Rishit Verma</h2>
              <p className="flap-lede">
                I&rsquo;m a computer science student at BITS Pilani (B.E., 2024–2028). I grew up in Tokyo, where my family still lives. I build
                backend services, the deployment and observability around them, and AI agents held in place by deterministic rules and offline
                evals. Right now I&rsquo;m exploring agentic engineering and MLOps.
              </p>
              <p className="flap-p">
                On campus I run backend infrastructure for the fests through the Department of Visual Media, work on the university&rsquo;s
                administrative systems, and I&rsquo;m a CoSTAAn for APOGEE &rsquo;27. I prefer systems you can verify from code and tests:
                explicit memory and cost budgets, checksummed persistence, reproducible benchmarks, and hard-negative eval sets rather than
                unmeasured claims.
              </p>
              <p className="flap-p">
                Away from the keyboard: running and the gym, cooking, planning trips, finding new music, and hunting down a good deal.
              </p>
            </div>
          </div>

          <div className="cv-list">
            <h3 className="cv-h">Positions</h3>
            <ol className="xp">
              {EXPERIENCE.map((x) => (
                <li key={x.role} className="xp-item">
                  <p className="xp-when tnum">{x.when}</p>
                  <div>
                    <p className="xp-role">
                      {x.role}, <span className="xp-org">{x.org}</span>
                    </p>
                    <p className="xp-what">{x.what}</p>
                    <ul className="xp-points">
                      {x.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
            <h3 className="cv-h">Tools</h3>
            <dl className="tools">
              {TOOLS.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section wrap corr" id="contact" aria-labelledby="contact-title">
          <p className="sec-k">Correspondence</p>
          <h2 id="contact-title" className="corr-title">
            Write to <a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a>
          </h2>
          <p className="corr-dek">For engineering roles or technical conversations.</p>
          <ul className="corr-links">
            <li>
              <a href="https://github.com/rish-kun" target="_blank" rel="noreferrer">
                GitHub <Arrow />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href="https://linkedin.com/in/rish-kun" target="_blank" rel="noreferrer">
                LinkedIn <Arrow />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href="/resume.pdf">
                Résumé, PDF <Arrow />
              </a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="foot wrap">
        <p className="foot-col">
          <span className="foot-k">Colophon.</span> press.rishit is set in Newsreader and Instrument Sans. The covers use IBM Plex Mono, Bodoni
          Moda, Big Shoulders, Cormorant Garamond, Unbounded, Libre Caslon Display and Syne. Every book is CSS and SVG, lit by one key light;
          there are no images of books here. {fmt(TOTAL_COMMITS)} commits printed since 2020.
        </p>
        <p className="foot-meta">© 2026 Rishit Verma</p>
      </footer>
      <Reader />
    </PressProvider>
  );
}
