import Arrow from "@/components/Arrow";
import CommitTimeline from "@/components/CommitTimeline";
import Disc from "@/components/Disc";
import LiveMeta from "@/components/LiveMeta";
import { content } from "@/content";

const pad = (n: number) => String(n).padStart(2, "0");

function Lines({ lines, className }: { lines: [string, boolean][]; className: string }) {
  return (
    <span aria-hidden className={`lines ${className}`}>
      {lines.map(([text, indent], i) => (
        <span key={text} className={indent ? "line in" : "line"} style={{ animationDelay: `${i * 70}ms` }}>
          {text}
        </span>
      ))}
    </span>
  );
}

export default function Home() {
  const { featured, more, roles } = content;

  return (
    <>
      <a href="#work" className="skip">
        Skip to the work
      </a>

      <div className="band band-page hero-band">
        <Disc />
        <div className="wrap blend">
          <header className="top">
            <a href="#top" className="top-name">
              {content.name}
            </a>
            <nav aria-label="Sections">
              <a href="#work" className="top-link">
                Work
              </a>
              <a href="#timeline" className="top-link">
                Timeline
              </a>
              <a href="#contact" className="top-link">
                Contact
              </a>
              <a href={content.resume} className="pill">
                Resume <span aria-hidden>↓</span>
              </a>
            </nav>
          </header>

          <main id="top" className="hero">
            <aside className="hero-margin" aria-label="At a glance">
              <p className="meta">
                BITS Pilani
                <br />
                CS &rsquo;28
              </p>
              <LiveMeta />
              <p className="meta meta-focus">
                {content.focus.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </p>
            </aside>

            <div className="hero-main">
              <h1>
                <span className="sr-only">{content.statement}</span>
                <Lines lines={content.linesWide} className="lines-wide" />
                <Lines lines={content.linesNarrow} className="lines-narrow" />
              </h1>
            </div>

            <div className="hero-foot">
              <p className="lede">{content.intro}</p>
              <ul className="hero-links">
                <li>
                  <a href={content.resume} className="link">
                    Resume (PDF)
                  </a>
                </li>
                <li>
                  <a href={content.github} className="link" target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={content.linkedin} className="link" target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={`mailto:${content.email}`} className="link">
                    Email
                  </a>
                </li>
              </ul>
            </div>
          </main>
        </div>
      </div>

      <section id="work" aria-labelledby="work-heading" className="band band-loud">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="work-heading" className="label">
              Selected work
            </h2>
            <p className="label label-quiet">Start with these two.</p>
          </div>

          {featured.map((project, index) => (
            <article key={project.name} className="feat">
              <p className="feat-meta">
                <span>{pad(index + 1)}</span>
                <span>{project.alias}</span>
                <span>{project.year}</span>
              </p>
              <h3 className="feat-name">
                <a href={project.links[0].href} target="_blank" rel="noopener noreferrer">
                  {project.nameParts[0]}
                  <wbr />
                  <span className="feat-name-b">
                    {project.nameParts[1]}
                    <Arrow />
                  </span>
                  <span className="sr-only"> on GitHub</span>
                </a>
              </h3>

              <div className="feat-body">
                <div className="feat-side">
                  <ul className="stack" aria-label="Stack">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <ul className="feat-links">
                    {project.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href} className="link" target="_blank" rel="noopener noreferrer">
                          {link.label}
                          <Arrow />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="feat-main">
                  <p className="feat-summary">{project.summary}</p>
                  <dl className="figures">
                    {project.figures.map((figure) => (
                      <div key={figure.caption}>
                        <dt>
                          {figure.value}
                          {figure.unit && <span className="unit">{figure.unit}</span>}
                        </dt>
                        <dd>{figure.caption}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="feat-notes">
                    {project.notes.map((note) => (
                      <p key={note}>{note}</p>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CommitTimeline />

      <div className="band band-page">
        <div className="wrap">
          <section aria-labelledby="more-heading" className="block">
            <div className="sec-head">
              <h2 id="more-heading" className="label">
                More work
              </h2>
              <p className="label label-quiet">Systems, developer tools, AI agents.</p>
            </div>
            <ol className="index">
              {more.map((entry, index) => (
                <li key={entry.name}>
                  <span className="index-n" aria-hidden>
                    {pad(index + 3)}
                  </span>
                  <div className="index-main">
                    <h3>
                      {entry.href ? (
                        <a href={entry.href} target="_blank" rel="noopener noreferrer">
                          {entry.name}
                          <Arrow />
                        </a>
                      ) : (
                        entry.name
                      )}
                    </h3>
                    <p>{entry.summary}</p>
                  </div>
                  <p className="index-meta">
                    <span>{entry.year}</span>
                    <span>{entry.href ? "Public" : "Private, no link"}</span>
                    <span>{entry.stack}</span>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="about-heading" className="block about">
            <div className="sec-head">
              <h2 id="about-heading" className="label">
                About
              </h2>
            </div>
            <div className="about-grid">
              <div className="about-side">
                <p className="small">{content.about}</p>
                <p className="small">
                  <span className="label-inline">Currently</span> {content.currently}
                </p>
              </div>
              <p className="principle">{content.principle}</p>
            </div>

            <ol className="index roles" aria-label="Experience">
              {roles.map((role) => (
                <li key={role.org}>
                  <span className="index-n">{role.dates}</span>
                  <div className="index-main">
                    <h3>{role.org}</h3>
                    <p>{role.line}</p>
                  </div>
                  <p className="index-meta">
                    <span>{role.title}</span>
                  </p>
                </li>
              ))}
            </ol>

            <dl className="skills">
              {content.skills.map(([area, list]) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>{list}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <footer id="contact" className="band band-flip contact">
        <div className="wrap">
          <p className="label">{content.contactLine}</p>
          <p className="mail">
            <a href={`mailto:${content.email}`}>
              <span className="mail-a">mail.</span>
              <wbr />
              <span className="mail-b">rishit.verma</span>
              <wbr />
              <span className="mail-c">@gmail.com</span>
            </a>
          </p>
          <div className="contact-foot">
            <ul className="hero-links">
              <li>
                <a href={content.github} className="link" target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={content.linkedin} className="link" target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={content.resume} className="link">
                  Resume (PDF)
                </a>
              </li>
            </ul>
            <p className="meta">
              {content.name} · BITS Pilani
              {process.env.NEXT_PUBLIC_BUILD_SHA ? ` · rev ${process.env.NEXT_PUBLIC_BUILD_SHA}` : ""}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
