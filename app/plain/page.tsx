import type { Metadata } from "next";
import Link from "next/link";
import { ENTRIES, ME } from "../world/content";
import "./plain.css";

export const metadata: Metadata = {
  title: "Rishit Verma — plain view",
  description: "Projects, resume and contact on one page.",
};

// One plain sentence per entry; the world tells the same facts with more colour.
const SUM: Record<string, string> = {
  tracker:
    "I track Claude Code plan usage across a team sharing Claude subscriptions, with a Rust CLI, Go API, Postgres storage, a React dashboard and a Claude Code plugin. Only counts leave the machine.",
  cache:
    "An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API: exact match first, then a SIMD flat scan, with Greedy-Dual-Size eviction and CRC-32 checksummed snapshots.",
  fest: "The production Django backend behind registration, payments, QR entry, notifications and food ordering for BITS Pilani's cultural and technical fests.",
  admin:
    "Internal administrative and student-service platforms for BITS Pilani: the official hostel allocation modeled as a multiple-knapsack problem, the Student Welfare Division portal, an ERP and a complaints workflow.",
  harness:
    "A domain-agnostic Python harness that iterates on an agent's plugins and loop against paired, noise-gated evals inside isolated sandboxes.",
  hush: "A local-first meeting notebook for Apple Silicon Macs that records system audio, transcribes and diarizes on-device, and rejects any summary claim it cannot cite.",
  deal: "An acquisition-target screening agent built for ContextCon 05 that verifies seller claims against external records and gates outreach on human approval.",
  openlane: "A solo, eligibility-aware job and internship finder backed by live employer inventories.",
};

const pick = (ids: string[]) => ids.map((id) => ENTRIES.find((e) => e.id === id)!);

export default function Plain() {
  const flagships = pick(["tracker", "cache"]);
  const more = pick(["fest", "admin", "harness", "hush", "deal", "openlane"]);
  const roles = pick(["vitalize", "costaan", "wsc"]);
  return (
    <main className="pl">
      <header className="pl-head">
        <div>
          <p className="pl-eyebrow">BITS Pilani · CS &apos;28 · from Tokyo</p>
          <h1>{ME.name}</h1>
          <p className="pl-lede">{ME.line}</p>
          <p className="pl-sub">
            I&apos;m a computer science student at BITS Pilani (2024–2028). I grew up in Tokyo, where my family still
            lives. Right now I&apos;m exploring agentic engineering and MLOps.
          </p>
        </div>
        <nav className="pl-links" aria-label="Contact">
          <a className="pl-primary" href={ME.resume}>
            Resume (PDF)
          </a>
          <a href={`mailto:${ME.email}`}>{ME.email}</a>
          <a href={ME.github}>GitHub</a>
          <a href={ME.linkedin}>LinkedIn</a>
          <Link href="/">Walk the world →</Link>
        </nav>
      </header>

      <section aria-labelledby="pl-f">
        <h2 id="pl-f">Start with these two</h2>
        <div className="pl-two">
          {flagships.map((e) => (
            <article key={e.id}>
              <h3>
                {e.title} <span>{e.meta}</span>
              </h3>
              <p>{SUM[e.id]}</p>
              <ul className="pl-facts">
                {e.stats!.map((s) => (
                  <li key={s.l}>
                    <b>{s.v}</b> {s.l}
                  </li>
                ))}
              </ul>
              <p className="pl-stack">{e.stack!.join(" · ")}</p>
              <p className="pl-a">
                {e.links!.map((l) => (
                  <a key={l.href} href={l.href}>
                    {l.label}
                  </a>
                ))}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="pl-m">
        <h2 id="pl-m">More work</h2>
        <ul className="pl-list">
          {more.map((e) => (
            <li key={e.id}>
              <h3>
                {e.title} <span>{e.meta}</span>
              </h3>
              <p>
                {SUM[e.id]}
                {e.stats ? " " + e.stats.map((s) => `${s.v} ${s.l}`).join("; ") + "." : ""}
              </p>
              {e.links && (
                <p className="pl-a">
                  {e.links.map((l) => (
                    <a key={l.href} href={l.href}>
                      {l.label}
                    </a>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pl-e">
        <h2 id="pl-e">Experience</h2>
        <ul className="pl-list">
          {roles.map((e) => (
            <li key={e.id}>
              <h3>
                {e.title} <span>{e.meta}</span>
              </h3>
              <p>{e.how!.map((h) => h.t).join(" ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="pl-foot">
        Rishit Verma · BITS Pilani · <a href={`mailto:${ME.email}`}>{ME.email}</a> · <a href={ME.github}>GitHub</a> ·{" "}
        <a href={ME.linkedin}>LinkedIn</a> · <a href={ME.resume}>Resume</a>
      </footer>
    </main>
  );
}
