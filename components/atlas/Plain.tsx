"use client";

import { ORDER, ROOM } from "@/lib/plan";
import { useTimeline } from "@/lib/timeline";
import { RoomBody } from "./Rooms";

export default function Plain() {
  const timeline = useTimeline();
  return (
    <div className="plain">
      <header className="plain-head">
        <a href="/" className="plain-back">
          ← Back to the plan
        </a>
        <h1>Rishit Verma</h1>
        <p className="tb-pos">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
        <p className="tb-sub">
          CS at BITS Pilani, 2024–2028. Right now I’m exploring agentic engineering and MLOps.
        </p>
        <ul className="tb-links">
          <li><a href="/resume.pdf">Résumé (PDF)</a></li>
          <li><a href="https://github.com/rish-kun">GitHub</a></li>
          <li><a href="https://linkedin.com/in/rish-kun">LinkedIn</a></li>
          <li><a href="mailto:mail.rishit.verma@gmail.com">mail.rishit.verma@gmail.com</a></li>
        </ul>
        <nav aria-label="Contents" className="plain-toc">
          <ol>
            {ORDER.map((id) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <span className="s-no">{ROOM[id].no}</span> {ROOM[id].name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>
      <main>
        {ORDER.map((id) => (
          <section key={id} id={id} aria-labelledby={`h-${id}`} className={`plain-room sheet-body room-${id}`}>
            <RoomBody room={ROOM[id]} timeline={timeline} />
          </section>
        ))}
      </main>
    </div>
  );
}
