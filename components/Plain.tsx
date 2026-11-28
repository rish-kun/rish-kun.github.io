import { EXPERIENCE, LINKS, STORIES } from "@/lib/stories";

/** Everything a recruiter needs, as ordinary HTML on one screen. */
export default function Plain() {
  const projects = STORIES.filter((s) => s.plain);
  return (
    <section id="plain" className="plain" aria-labelledby="plain-h">
      <div className="plain-in">
        <header>
          <p className="kicker">Plain view</p>
          <h2 id="plain-h">Rishit Verma</h2>
          <p className="plain-lede">
            I’m a computer science student at BITS Pilani (2024–2028), previously based in Tokyo. I build backends, the infrastructure they run on, and AI agents with guardrails and evals. Right now I’m exploring agentic engineering and MLOps.
          </p>
          <p className="actions">
            <a href={LINKS.resume}>Resume (PDF)</a>
            <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
            <a href={LINKS.github}>GitHub</a>
            <a href={LINKS.linkedin}>LinkedIn</a>
          </p>
          <h3>Experience</h3>
          <ul className="plain-xp">
            {EXPERIENCE.map((e) => (
              <li key={e.role}>
                <b>{e.role}</b>, {e.org} <span>{e.dates}</span>
              </li>
            ))}
          </ul>
          <p className="back">
            <a href="#top">↑ Back to the room</a>
          </p>
        </header>
        <div>
          <h3>Projects</h3>
          <ul className="plain-list">
            {projects.map((p) => (
              <li key={p.id}>
                <p>
                  <b>{p.title}</b>
                  {p.links?.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                  {p.isPrivate && <i>private</i>}
                </p>
                <p>{p.plain}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
