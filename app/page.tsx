import type { CSSProperties } from "react";
import { CommitCalendar } from "@/components/CommitCalendar";
import Work from "@/components/Work";
import CommitField from "@/components/CommitField";
import GridToggle from "@/components/GridToggle";
import { ABOUT, EXPERIENCE, LINKS, NOW, OFF_HOURS, POSITIONING, PROJECTS, SKILLS } from "@/lib/content";

const col = (c: string): CSSProperties => ({ gridColumn: c });

function SectionHead({ no, title, children, id }: { no: string; title: string; id: string; children?: React.ReactNode }) {
  return (
    <div className="grid sec-head">
      <span className="sec-num t-sm sh-no">{no}</span>
      <h2 id={id} className="t-h2 sh-title">
        {title}
      </h2>
      {children ? <div className="t-body muted sh-intro">{children}</div> : null}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>

      <header className="hero" id="top">
        <div className="hero-cols" aria-hidden="true">
          <div className="grid" style={{ height: "100%" }}>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${i * 40}ms` }} className={i >= 6 ? "c-wide" : ""} />
            ))}
          </div>
        </div>

        <div className="grid topbar t-sm">
          <div className="tb-a">
            <b>Rishit Verma</b>
            <br />
            <span className="muted">Backend, infrastructure, AI agents</span>
            <span className="muted tb-mobile"> · BITS Pilani</span>
          </div>
          <div className="tb-b">
            BITS Pilani
            <br />
            <span className="muted">Computer science, 2024–28</span>
          </div>
          <div className="tb-c">
            From Tokyo
            <br />
            <span className="muted">Now in Pilani, India</span>
          </div>
          <nav className="nav tb-d" aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#index">Index</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="/plain/">Plain</a>
            <GridToggle />
          </nav>
        </div>

        <div className="grid hero-main">
          <h1 className="name" style={col("1 / span 8")}>
            <span className="line">
              <span>Rishit</span>
            </span>
            <span className="line">
              <span>
                Verma<i className="dot" aria-hidden="true" />
              </span>
            </span>
          </h1>
          <div className="statement">
            <p className="t-lead fade-in" style={{ "--d": "380ms" } as CSSProperties}>
              {POSITIONING}
            </p>
            <p className="t-sm muted fade-in" style={{ marginTop: 12, "--d": "480ms" } as CSSProperties}>
              {NOW}
            </p>
            <div className="fade-in hero-ctas" style={{ "--d": "580ms" } as CSSProperties}>
              <a className="btn primary" href="#work">
                See the work <span aria-hidden>↓</span>
              </a>
              <a className="btn" href={LINKS.resume}>
                Resume <span className="btn-note">PDF</span>
              </a>
            </div>
          </div>
        </div>

        <CommitCalendar />
      </header>

      <main>
        <section className="section work" id="work" aria-labelledby="work-title">
          <SectionHead no="01" title="Start here" id="work-title">
            <p>
              Two systems I’d most like you to read. Each is drawn on the same 12 × 12 plate: as you scroll, its cells,
              rules and type blocks rearrange into the next part of the design.
            </p>
          </SectionHead>
          <Work />
        </section>

        <section className="section" id="index" aria-labelledby="index-title">
          <SectionHead no="02" title="Also built" id="index-title">
            <p>Production backends, campus systems, agents and tools. Open any row for the details.</p>
          </SectionHead>
          <div className="wrap">
            <div className="index">
              {PROJECTS.map((p, i) => (
                <details key={p.name}>
                  <summary className="grid" style={{ paddingInline: 0 }}>
                    <span className="t-sm muted i-no">{String(i + 1).padStart(2, "0")}</span>
                    <span className="i-name">{p.name}</span>
                    <span className="t-sm muted i-sum">{p.summary}</span>
                    <span className="t-sm muted i-year">{p.year}</span>
                    <span className="i-plus" aria-hidden="true" />
                  </summary>
                  <div className="grid i-body" style={{ paddingInline: 0 }}>
                    <ul className="t-body i-list">
                      {p.details.map((d, j) => (
                        <li key={j}>{d}</li>
                      ))}
                    </ul>
                    <dl className="t-sm i-meta">
                      <dt className="muted">Stack</dt>
                      <dd>{p.stack}</dd>
                      <dt className="muted" style={{ marginTop: 8 }}>
                        Source
                      </dt>
                      <dd>
                        {p.link ? (
                          <a className="link" href={p.link.href} target="_blank" rel="noreferrer">
                            {p.link.label} <span className="arrow">↗</span>
                          </a>
                        ) : (
                          "Private repository"
                        )}
                      </dd>
                    </dl>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="commits" aria-labelledby="commits-title">
          <SectionHead no="03" title="Where the commits went" id="commits-title">
            <p>
              The calendar up top shows when. This shows what: each month stacked by project theme, refreshed weekly
              from GitHub’s contributor stats. Flagships keep their colours.
            </p>
          </SectionHead>
          <CommitField />
          <div className="grid">
            <p className="t-cap muted fs-field" style={{ marginTop: 16 }}>
              Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories
              with more than 10,000 commits.
            </p>
          </div>
        </section>

        <section className="section" id="experience" aria-labelledby="xp-title">
          <SectionHead no="04" title="Experience" id="xp-title" />
          <div className="wrap" style={{ marginTop: 40 }}>
            {EXPERIENCE.map((x) => (
              <article key={x.role} className="grid xp" style={{ paddingInline: 0 }}>
                <p className="t-sm muted xp-dates">{x.dates}</p>
                <div className="xp-role">
                  <h3 className="t-h3">{x.role}</h3>
                  <p className="t-body" style={{ marginTop: 4 }}>
                    {x.org}
                  </p>
                  <p className="t-sm muted" style={{ marginTop: 8 }}>
                    {x.context}
                  </p>
                </div>
                <ul className="t-body xp-list">
                  {x.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="about" aria-labelledby="about-title">
          <SectionHead no="05" title="About" id="about-title" />
          <div className="grid" style={{ marginTop: 40, rowGap: 40 }}>
            <figure className="ab-photo">
              <div className="portrait">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/avatar.jpeg" alt="Rishit smiling in sunglasses on a fort wall in Rajasthan" width={1064} height={1186} loading="lazy" decoding="async" />
              </div>
              <figcaption className="t-cap muted" style={{ marginTop: 8 }}>
                Me, somewhere in Rajasthan.
              </figcaption>
            </figure>
            <div className="ab-text">
              {ABOUT.map((p, i) => (
                <p key={i} className={i === 0 ? "t-lead" : "t-body"} style={{ marginTop: i ? 16 : 0 }}>
                  {p}
                </p>
              ))}
            </div>
            <div className="ab-facts">
              <dl className="facts-grid t-sm">
                {OFF_HOURS.map(([k, v]) => (
                  <div key={k}>
                    <dt className="muted">{k}</dt>
                    <dd style={{ fontWeight: 600 }}>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <dl className="ab-skills t-sm">
              {SKILLS.map(([k, v]) => (
                <div key={k} className="sk-row">
                  <dt className="muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" id="contact" aria-labelledby="contact-title">
          <SectionHead no="06" title="Contact" id="contact-title">
            <p>Reach out by email for engineering roles or technical conversations.</p>
          </SectionHead>
          <div className="grid" style={{ marginTop: 40, rowGap: 24 }}>
            <a className="mail" href={`mailto:${LINKS.email}`} style={col("1 / -1")}>
              {LINKS.email.replace("@", "​@")}
              <i className="mail-dot" aria-hidden="true" />
            </a>
            <div className="contact-links t-body" style={col("1 / -1")}>
              <a className="link" href={LINKS.github} target="_blank" rel="noreferrer">
                GitHub <span className="arrow">↗</span>
              </a>
              <a className="link" href={LINKS.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <span className="arrow">↗</span>
              </a>
              <a className="link" href={LINKS.resume}>
                Resume (PDF) <span className="arrow">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="grid foot t-cap">
        <span className="ft-a">Rishit Verma · BITS Pilani</span>
        <span className="ft-b muted">Set in Inter Tight on a 12-column grid with an 8 px baseline. Press G to see it.</span>
        <span className="ft-c">
          <a className="link" href="/plain/">
            Plain text version
          </a>
          {"  ·  "}
          <a className="link" href="#top">
            Back to top
          </a>
        </span>
      </footer>
    </>
  );
}
