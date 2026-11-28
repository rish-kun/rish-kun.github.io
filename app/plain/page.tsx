import type { Metadata } from "next";
import { ABOUT, EXPERIENCE, LINKS, POSITIONING, PROJECTS, SKILLS, STEPS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Rishit Verma — plain text",
  description: POSITIONING,
};

/** The whole site as one column of text: no motion, no diagrams. */
export default function Plain() {
  const heads = STEPS.filter((s) => s.kind === "head");
  return (
    <main className="wrap plain" style={{ maxWidth: 720, paddingTop: 48, paddingBottom: 96 }}>
      <p className="t-sm">
        <a className="link" href="/">
          ← Full site
        </a>
      </p>
      <h1 className="t-h2" style={{ marginTop: 32 }}>
        Rishit Verma
      </h1>
      <p className="t-lead" style={{ marginTop: 16 }}>
        {POSITIONING}
      </p>
      <p className="t-body muted" style={{ marginTop: 8 }}>
        <a className="link" href={`mailto:${LINKS.email}`}>{LINKS.email}</a> ·{" "}
        <a className="link" href={LINKS.github}>GitHub</a> ·{" "}
        <a className="link" href={LINKS.linkedin}>LinkedIn</a> ·{" "}
        <a className="link" href={LINKS.resume}>Resume (PDF)</a>
      </p>

      <h2 className="t-h3" style={{ marginTop: 56 }}>Start here</h2>
      {heads.map((h) => {
        const steps = STEPS.slice(STEPS.indexOf(h) + 1).filter((s) => s.kind === "step");
        const mine = steps.slice(0, h.project === "semantic-cache" ? 4 : 3);
        return (
          <section key={h.project} style={{ marginTop: 32 }}>
            <h3 className="t-lead" style={{ fontWeight: 700 }}>{h.project}</h3>
            <p className="t-body" style={{ marginTop: 8 }}>{h.summary}</p>
            {mine.map((s) =>
              s.kind === "step" ? (
                <div key={s.no} style={{ marginTop: 16 }}>
                  <h4 className="t-body" style={{ fontWeight: 600 }}>{s.title}</h4>
                  {s.body.map((p, i) => (
                    <p key={i} className="t-body muted" style={{ marginTop: 4 }}>{p}</p>
                  ))}
                  {s.facts ? (
                    <p className="t-body muted" style={{ marginTop: 4 }}>
                      {s.facts.map(([k, v]) => `${k}: ${v}`).join(" · ")}
                    </p>
                  ) : null}
                </div>
              ) : null,
            )}
            <p className="t-sm" style={{ marginTop: 12 }}>
              {h.meta.map(([k, v]) => `${k}: ${v}`).join(" · ")} ·{" "}
              {h.links.map((l, i) => (
                <span key={l.href}>
                  {i ? " · " : ""}
                  <a className="link" href={l.href}>{l.label}</a>
                </span>
              ))}
            </p>
          </section>
        );
      })}

      <h2 className="t-h3" style={{ marginTop: 56 }}>Also built</h2>
      {PROJECTS.map((p) => (
        <section key={p.name} style={{ marginTop: 24 }}>
          <h3 className="t-body" style={{ fontWeight: 700 }}>
            {p.name} <span className="muted" style={{ fontWeight: 400 }}>· {p.year}</span>
          </h3>
          <p className="t-body">{p.summary}</p>
          <ul className="t-body muted" style={{ marginTop: 4, paddingLeft: 18, listStyle: "disc" }}>
            {p.details.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
          <p className="t-sm" style={{ marginTop: 4 }}>
            {p.stack} · {p.link ? <a className="link" href={p.link.href}>{p.link.label}</a> : "Private repository"}
          </p>
        </section>
      ))}

      <h2 className="t-h3" style={{ marginTop: 56 }}>Experience</h2>
      {EXPERIENCE.map((x) => (
        <section key={x.role} style={{ marginTop: 24 }}>
          <h3 className="t-body" style={{ fontWeight: 700 }}>{x.role}, {x.org}</h3>
          <p className="t-sm muted">{x.dates} · {x.context}</p>
          <ul className="t-body" style={{ marginTop: 4, paddingLeft: 18, listStyle: "disc" }}>
            {x.bullets.map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        </section>
      ))}

      <h2 className="t-h3" style={{ marginTop: 56 }}>About</h2>
      {ABOUT.map((p, i) => <p key={i} className="t-body" style={{ marginTop: 12 }}>{p}</p>)}
      <ul className="t-body muted" style={{ marginTop: 12 }}>
        {SKILLS.map(([k, v]) => <li key={k}><b style={{ color: "var(--ink)" }}>{k}:</b> {v}</li>)}
      </ul>
    </main>
  );
}
