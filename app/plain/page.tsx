import type { Metadata } from "next";
import Link from "next/link";
import { EXPERIENCE, ME, PLACES, SKILLS } from "../island/content";
import "./plain.css";

export const metadata: Metadata = {
  title: "Rishit Verma — plain view",
  description: "My projects, experience, resume and contact on one page.",
};

const projects = PLACES.filter((p) => p.project);
const ext = { target: "_blank", rel: "noreferrer" } as const;

export default function Plain() {
  return (
    <main className="pl">
      <header className="pl-head">
        <div>
          <h1>{ME.name}</h1>
          <p className="pl-line">{ME.line}</p>
          <p className="pl-sub">
            Computer science at BITS Pilani (B.E., 2024–2028). I grew up in Tokyo. Right now I&apos;m exploring agentic
            engineering and MLOps.
          </p>
        </div>
        <nav aria-label="Contact and links">
          <a className="pl-primary" href={`mailto:${ME.email}`}>
            {ME.email}
          </a>
          <a href={ME.resume}>Resume (PDF)</a>
          <a href={ME.github} {...ext}>
            GitHub
          </a>
          <a href={ME.linkedin} {...ext}>
            LinkedIn
          </a>
          <Link href="/">Back to the islands</Link>
        </nav>
      </header>

      <section aria-labelledby="pl-projects">
        <h2 id="pl-projects">Projects</h2>
        <div className="pl-flag">
          {projects
            .filter((p) => p.flagship)
            .map((p) => (
              <article key={p.id}>
                <h3>
                  {p.title} <span>{p.sub} · {p.year}</span>
                </h3>
                <p>{p.lede}</p>
                {p.stats && <p className="pl-stats">{p.stats.map((s) => `${s.v} ${s.l}`).join(" · ")}</p>}
                <ul>
                  {p.steps?.map((s) => (
                    <li key={s.h}>{s.p}</li>
                  ))}
                </ul>
                <p className="pl-stack">{p.stack?.join(" · ")}</p>
                <p className="pl-links">
                  {p.links?.map((l) => (
                    <a key={l.href} href={l.href} {...ext}>
                      {l.label}
                    </a>
                  ))}
                </p>
              </article>
            ))}
        </div>
        <div className="pl-more">
          {projects
            .filter((p) => !p.flagship)
            .map((p) => (
              <article key={p.id}>
                <h3>
                  {p.title} <span>{[p.sub, p.year, p.priv ? "private" : null].filter(Boolean).join(" · ")}</span>
                </h3>
                <p>{p.lede}</p>
                {p.stats && <p className="pl-stats">{p.stats.map((s) => `${s.v} ${s.l}`).join(" · ")}</p>}
                <p className="pl-stack">{p.stack?.join(" · ")}</p>
                {p.links && (
                  <p className="pl-links">
                    {p.links.map((l) => (
                      <a key={l.href} href={l.href} {...ext}>
                        {l.label}
                      </a>
                    ))}
                  </p>
                )}
              </article>
            ))}
        </div>
      </section>

      <div className="pl-cols">
        <section aria-labelledby="pl-exp">
          <h2 id="pl-exp">Experience</h2>
          {EXPERIENCE.map((e) => (
            <article key={e.role} className="pl-exp">
              <h3>
                {e.role} <span>{e.org} · {e.dates}</span>
              </h3>
              <ul>
                {e.points.map((pt) => (
                  <li key={pt.slice(0, 30)}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>
        <section aria-labelledby="pl-skills">
          <h2 id="pl-skills">Skills</h2>
          <dl className="pl-skills">
            {SKILLS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h2>Outside tech</h2>
          <p className="pl-out">Running and the gym, cooking, travel planning, music discovery, and deal-hunting for gadgets and clothes.</p>
        </section>
      </div>
    </main>
  );
}
