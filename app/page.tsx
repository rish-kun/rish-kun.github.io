import CommitTimeline from "@/components/CommitTimeline";
import Presence from "@/components/Presence";
import Sentence from "@/components/Sentence";
import Viewport from "@/components/Viewport";
import { config, type Secondary } from "@/config";

const BUILD_SHA = process.env.NEXT_PUBLIC_BUILD_SHA ?? "dev";
const BUILD_DATE = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden>↗</span>
    </a>
  );
}

export default function Home() {
  const secondary: Secondary[] = config.showOpsPilot
    ? [...config.secondary, config.opsPilot]
    : config.secondary;

  return (
    <>
      <a className="skip caps" href="#work">
        Skip to work
      </a>

      <header className="hero wrap">
        <p className="hero-top caps">
          <span>{config.fullName}</span>
          <span className="muted">{config.eyebrow}</span>
        </p>

        <Sentence />

        <div className="hero-foot">
          <Presence />
          <nav className="hero-links caps" aria-label="Start here">
            <ul>
              <li>
                <a className="link" href="#claude-tracker">
                  claude-tracker
                </a>
              </li>
              <li>
                <a className="link" href="#semantic-cache">
                  semantic-cache
                </a>
              </li>
              <li>
                <a className="link" href={config.resumePath}>
                  Résumé (PDF)
                </a>
              </li>
            </ul>
            <ul>
              <li className="muted">Elsewhere</li>
              <li>
                <External href={config.github}>GitHub</External>
              </li>
              <li>
                <External href={config.linkedin}>LinkedIn</External>
              </li>
              <li>
                <a className="link" href={`mailto:${config.email}`}>
                  Email
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section id="work" className="row" aria-labelledby="work-label">
          <h2 id="work-label" className="caps label">
            Work
          </h2>
          <div className="row-body">
            <p className="lede">{config.positioning}</p>

            {config.featured.map((project) => (
              <article key={project.id} id={project.id} className="featured">
                <h3>
                  <a href={project.links[0].href} target="_blank" rel="noopener noreferrer">
                    {project.name}
                  </a>
                  <span className="caps muted tnum">{project.year}</span>
                </h3>
                <p>{project.summary}</p>
                <p className="secondary">{project.detail}</p>
                <p className="caps muted">{project.stack.join(" · ")}</p>
                <p className="caps featured-links">
                  {project.links.map((link) => (
                    <External key={link.href} href={link.href}>
                      {link.label}
                    </External>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="row" aria-labelledby="also-label">
          <h2 id="also-label" className="caps label">
            Also
          </h2>
          <ul className="row-body list">
            {secondary.map((project) => (
              <li key={project.name}>
                <span className="list-name">
                  {project.href ? (
                    <External href={project.href}>{project.name}</External>
                  ) : (
                    project.name
                  )}
                </span>
                <span className="list-text">{project.summary}</span>
                <span className="list-meta caps muted tnum">
                  {project.year}
                  {!project.href && " · private"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="row" aria-labelledby="now-label">
          <h2 id="now-label" className="caps label">
            Now
          </h2>
          <div className="row-body prose">
            <p>
              <em>{config.now.lead}</em> {config.now.rest}
            </p>
          </div>
        </section>

        <section className="row" aria-labelledby="about-label">
          <h2 id="about-label" className="caps label">
            About
          </h2>
          <div className="row-body prose">
            {config.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="row" aria-labelledby="past-label">
          <h2 id="past-label" className="caps label">
            Experience
          </h2>
          <ul className="row-body list">
            {config.experience.map((job) => (
              <li key={job.org}>
                <span className="list-name">
                  {job.org}
                  <span className="list-role">{job.role}</span>
                </span>
                <span className="list-text">{job.summary}</span>
                <span className="list-meta caps muted tnum">{job.dates}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="row" aria-labelledby="stack-label">
          <h2 id="stack-label" className="caps label">
            Tools
          </h2>
          <dl className="row-body tools">
            {config.skills.map((group) => (
              <div key={group.label}>
                <dt>{group.label}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="commits" className="row row-wide" aria-labelledby="commits-label">
          <div className="row-head">
            <h2 id="commits-label" className="caps label">
              Commits
            </h2>
            <p className="prose-small">{config.timeline.intro}</p>
          </div>
          <CommitTimeline />
        </section>
      </main>

      <footer className="wrap closing">
        <p className="sentence sentence-closing">
          Say hello by{" "}
          <a className="slot" href={`mailto:${config.email}`}>
            email
          </a>
          .
        </p>
        <p className="prose-small closing-line">
          {config.contactLine}{" "}
          <a className="link" href={`mailto:${config.email}`}>
            {config.email}
          </a>
        </p>

        <div className="signature" aria-hidden>
          <span className="signature-name">{config.name}</span>
          <svg viewBox="0 0 220 28" preserveAspectRatio="none" focusable="false">
            <path d="M3 17 C 38 6, 92 4, 132 11 S 196 20, 217 7 C 205 22, 168 26, 118 22" pathLength="1" />
          </svg>
        </div>

        <div className="colophon caps">
          <ul>
            <li>
              <External href={config.github}>GitHub</External>
            </li>
            <li>
              <External href={config.linkedin}>LinkedIn</External>
            </li>
            <li>
              <a className="link" href={config.resumePath}>
                Résumé
              </a>
            </li>
          </ul>
          <p className="muted">
            <span>© 2026 {config.fullName}</span>
            <span>
              Rev{" "}
              {BUILD_SHA === "dev" ? (
                BUILD_SHA
              ) : (
                <a
                  className="link"
                  href={`${config.siteRepo}/commit/${BUILD_SHA}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {BUILD_SHA}
                </a>
              )}
            </span>
            {BUILD_DATE && <span>Built {BUILD_DATE}</span>}
            <Viewport />
          </p>
        </div>
      </footer>
    </>
  );
}
