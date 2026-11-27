import { Fragment } from "react";
import CommitTimeline from "@/components/CommitTimeline";
import { CacheFigure, TrackerFigure } from "@/components/Figures";
import {
  about,
  contact,
  experience,
  featured,
  projectsIntro,
  secondary,
  site,
  timelineCopy,
  type Project,
} from "@/config";

const nav = [
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#timeline", label: "Timeline" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

const figures: Record<string, { node: React.ReactNode; caption: string }> = {
  "claude-tracker": {
    node: <TrackerFigure />,
    caption:
      "What crosses the machine boundary in claude-tracker: usage counts go up, transcript contents stay local.",
  },
  "semantic-cache": {
    node: <CacheFigure />,
    caption:
      "The semantic-cache lookup path, from exact match through the contiguous vector scan to insert and snapshot.",
  },
};

/** Renders `backticked` spans as inline code. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, i) =>
        i % 2 === 1 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

function isExternal(href: string) {
  return href.startsWith("http");
}

function ProjectLinks({ project }: { project: Project }) {
  if (!project.links?.length) return null;
  return (
    <ul className="link-list">
      {project.links.map((l) => (
        <li key={l.href}>
          <a href={l.href} {...(isExternal(l.href) ? { rel: "noopener" } : {})}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Featured({ project, number }: { project: Project; number: string }) {
  const figure = figures[project.slug];
  const figNo = Object.keys(figures).indexOf(project.slug) + 1;
  return (
    <article className="entry row with-figure" id={project.slug}>
      <p className="note">
        <span>{number}</span>
        <span>{project.year}</span>
      </p>
      <div className="prose">
        <h3>
          {project.title}
          {project.alias && <span className="alias">{project.alias}</span>}
        </h3>
        <p className="summary">{project.summary}</p>
        <ul className="points">
          {project.notes.map((n) => (
            <li key={n}>
              <Rich text={n} />
            </li>
          ))}
        </ul>
        <p className="stack">{project.stack.join(", ")}</p>
        <ProjectLinks project={project} />
      </div>
      {figure && (
        <figure className="figure">
          <div className="plate">{figure.node}</div>
          <figcaption>
            <b>Fig. {figNo}.</b> {figure.caption}
          </figcaption>
        </figure>
      )}
    </article>
  );
}

function Secondary({ project, number }: { project: Project; number: string }) {
  return (
    <article className="entry row" id={project.slug}>
      <p className="note">
        <span>{number}</span>
        <span>{project.year}</span>
        {project.isPrivate && <span>private</span>}
      </p>
      <div className="prose">
        <h3>{project.title}</h3>
        <p className="summary">{project.summary}</p>
        <details className="more">
          <summary>
            {project.notes.length === 1
              ? "One implementation note"
              : `${project.notes.length} implementation notes`}
          </summary>
          <ul className="points">
            {project.notes.map((n) => (
              <li key={n}>
                <Rich text={n} />
              </li>
            ))}
          </ul>
        </details>
        <p className="stack">{project.stack.join(", ")}</p>
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <div className="page">
      <a className="skip-link" href="#content">
        Skip to content
      </a>

      <header className="running-head">
        <a className="home" href="#top">
          {site.name}
        </a>
        <nav aria-label="Sections">
          <ul>
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
            <li>
              <a href={site.resumePath}>Resume (PDF)</a>
            </li>
          </ul>
        </nav>
      </header>

      <main id="content">
        <section className="title-block" id="top" aria-labelledby="name">
          <div className="row">
            <p className="note">
              <span>{site.affiliation}</span>
            </p>
            <div>
              <h1 id="name">{site.name}</h1>
              <p className="thesis">{site.positioning}</p>
              <p className="subline">{site.subline}</p>
            </div>
          </div>

          <dl className="facts">
            <div className="row">
              <dt className="note">Currently</dt>
              <dd>
                {site.currently} {site.exploring}
              </dd>
            </div>
            <div className="row">
              <dt className="note">Focus</dt>
              <dd>{site.focus.join(", ")}</dd>
            </div>
            <div className="row">
              <dt className="note">Links</dt>
              <dd>
                <ul className="link-list">
                  <li>
                    <a className="primary" href="#projects">
                      View projects
                    </a>
                  </li>
                  <li>
                    <a href={site.resumePath}>Resume (PDF)</a>
                  </li>
                  <li>
                    <a href={site.github} rel="noopener">
                      GitHub
                    </a>
                  </li>
                  <li>
                    <a href={site.linkedin} rel="noopener">
                      LinkedIn
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${site.email}`}>Email</a>
                  </li>
                </ul>
              </dd>
            </div>
          </dl>
        </section>

        <section className="section" id="projects" aria-labelledby="projects-h">
          <div className="row section-head">
            <p className="note">§ 1</p>
            <div className="prose">
              <h2 id="projects-h">Projects</h2>
              <p className="lede">{projectsIntro}</p>
            </div>
          </div>

          {featured.map((p, i) => (
            <Featured key={p.slug} project={p} number={`1.${i + 1}`} />
          ))}

          <div className="row subhead-row">
            <p className="note" aria-hidden="true">
              also built
            </p>
            <div className="prose">
              <h3 className="subhead">Other work</h3>
            </div>
          </div>

          {secondary.map((p, i) => (
            <Secondary
              key={p.slug}
              project={p}
              number={`1.${featured.length + i + 1}`}
            />
          ))}
        </section>

        <section className="section" id="experience" aria-labelledby="experience-h">
          <div className="row section-head">
            <p className="note">§ 2</p>
            <div className="prose">
              <h2 id="experience-h">Experience</h2>
            </div>
          </div>

          {experience.map((job) => (
            <article className="entry row" key={job.role}>
              <p className="note">
                <span>{job.dates}</span>
              </p>
              <div className="prose">
                <h3>{job.role}</h3>
                <p className="org">{job.org}</p>
                <p className="summary">{job.context}</p>
                <ul className="points">
                  {job.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        <section className="section" id="timeline" aria-labelledby="timeline-h">
          <div className="row section-head">
            <p className="note">§ 3</p>
            <div className="prose">
              <h2 id="timeline-h">{timelineCopy.heading}</h2>
              <p className="lede">{timelineCopy.intro}</p>
            </div>
          </div>
          <div className="row">
            <figure className="wide" aria-labelledby="timeline-cap">
              <CommitTimeline />
              <figcaption id="timeline-cap">
                <b>Fig. 3.</b> Commits per month, stacked by project group.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="section" id="about" aria-labelledby="about-h">
          <div className="row section-head">
            <p className="note">§ 4</p>
            <div className="prose">
              <h2 id="about-h">About</h2>
            </div>
          </div>
          <div className="row entry">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="portrait"
                src={site.avatar.src}
                alt={site.avatar.alt}
                width={88}
                height={88}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="prose about-text">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <dl className="skills">
            {about.skills.map((s) => (
              <div className="row" key={s.area}>
                <dt className="note">{s.area}</dt>
                <dd>{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="section" id="contact" aria-labelledby="contact-h">
          <div className="row section-head">
            <p className="note">§ 5</p>
            <div className="prose">
              <h2 id="contact-h">{contact.heading}</h2>
              <p className="lede">{contact.line}</p>
              <a className="mail" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="colophon">
        <span>{site.name}</span>
        <span>BITS Pilani</span>
        <span className="spacer" />
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github} rel="noopener">
          GitHub
        </a>
        <a href={site.linkedin} rel="noopener">
          LinkedIn
        </a>
        <a href={site.resumePath}>Resume</a>
      </footer>
    </div>
  );
}
