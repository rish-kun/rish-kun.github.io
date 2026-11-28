import CityPoster from "@/components/CityPoster";
import CommitTimeline from "@/components/CommitTimeline";
import Hero from "@/components/Hero";
import Lights from "@/components/Lights";
import { BuildHash, LastPush, PilaniTime } from "@/components/LiveMeta";
import { TimelineProvider } from "@/components/TimelineData";
import { config } from "@/config";

const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Home() {
  return (
    <TimelineProvider>
      <a className="skip" href="#work">
        Skip to projects
      </a>

      <nav className="pill" aria-label="Site">
        <a className="pill-mark" href="#top" aria-label="Rishit Verma, back to top">
          RV
        </a>
        <a href="#work">Work</a>
        <a href="#timeline">Timeline</a>
        <a href="#about">About</a>
        <a href={config.resume}>Resume</a>
      </nav>

      <div id="top" />
      <Hero poster={<CityPoster id="poster-hero" months={30} />} />

      <main>
        <section className="intro wrap" aria-label="Introduction">
          <div>
            <p className="intro-claim">{config.now}</p>
            <p className="intro-now">
              <span className="label">Currently</span>
              {config.currently}
            </p>
          </div>
          <p className="intro-body">
            Computer science student at <strong>BITS Pilani</strong> (2024–2028). Recent work spans{" "}
            <em>a team Claude Code usage tracker in Rust and Go</em>,{" "}
            <em>a C++20 semantic cache with SIMD search</em>, and production backends for university fests
            and campus administration.
          </p>
        </section>

        <section id="work" className="work wrap" aria-labelledby="work-heading">
          <h2 id="work-heading" className="label">
            Start with these two
          </h2>
          {config.featured.map((project) => (
            <article key={project.name} id={project.name} className="feature">
              <header>
                <h3>{project.name}</h3>
                <p className="feature-meta">
                  <code>{project.alias}</code>
                  <span>{project.year}</span>
                </p>
                {project.timelineLabel && <Lights label={project.timelineLabel} />}
              </header>
              <div>
                <p className="feature-summary">{project.summary}</p>
                <ul className="feature-points">
                  {project.points?.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <p className="stack">{project.stack.join(" · ")}</p>
                <p className="links">
                  {project.links?.map((link) => (
                    <a key={link.href} href={link.href} {...external}>
                      {link.label}
                    </a>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </section>

        <CommitTimeline poster={<CityPoster id="poster-timeline" months={8} />} />

        <section className="also wrap" aria-labelledby="also-heading">
          <h2 id="also-heading" className="label">
            Also built
          </h2>
          <ul>
            {config.secondary.map((project) => (
              <li key={project.name}>
                <h3>
                  {project.name}
                  {project.alias && <span> {project.alias}</span>}
                </h3>
                <p>{project.summary}</p>
                <p className="also-meta">
                  <span>{project.year}</span>
                  {project.private && <span>Private, no public link</span>}
                  {project.links?.map((link) => (
                    <a key={link.href} href={link.href} {...external}>
                      {link.label}
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="exp wrap" aria-labelledby="exp-heading">
          <h2 id="exp-heading" className="label">
            Experience
          </h2>
          <ul>
            {config.experience.map((job) => (
              <li key={job.role}>
                <p className="exp-dates">{job.dates}</p>
                <div>
                  <h3>
                    {job.role} <span>{job.org}</span>
                  </h3>
                  <p>{job.line}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="about" className="about wrap" aria-labelledby="about-heading">
          <h2 id="about-heading" className="label">
            About
          </h2>
          <div className="about-grid">
            <p className="about-body">{config.about}</p>
            <dl className="skills">
              {config.skills.map(([area, items]) => (
                <div key={area}>
                  <dt>{area}</dt>
                  <dd>{items}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="contact">
        <div className="contact-field" aria-hidden="true" />
        <div className="wrap">
          <h2 className="label">Contact</h2>
          <p className="contact-line">{config.contactLine}</p>
          <a className="contact-mail" href={`mailto:${config.email}`}>
            {config.email}
          </a>
          <p className="links">
            <a href={config.github} {...external}>
              GitHub
            </a>
            <a href={config.linkedin} {...external}>
              LinkedIn
            </a>
            <a href={config.resume}>Resume (PDF)</a>
          </p>
          <p className="contact-meta">
            <span className="meta-item">Rishit Verma · BITS Pilani</span>
            <PilaniTime />
            <LastPush />
            <BuildHash />
          </p>
        </div>
      </footer>
    </TimelineProvider>
  );
}
