"use client";

import { useState } from "react";
import { links } from "@/lib/site";

const NOTES = ["hello.md", "now.md", "not-work.md"] as const;

export default function Notes() {
  const [tab, setTab] = useState<(typeof NOTES)[number]>("hello.md");
  return (
    <div className="dk-notes">
      <div className="dk-notes-tabs" role="tablist">
        {NOTES.map((n) => (
          <button key={n} role="tab" aria-selected={tab === n} onClick={() => setTab(n)}>
            {n}
          </button>
        ))}
      </div>
      <div className="dk-notes-body">
        {tab === "hello.md" && (
          <>
            <div className="dk-notes-me">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/avatar.jpeg" alt="Rishit Verma" width={52} height={52} />
              <h1>Hi, I&apos;m Rishit.</h1>
            </div>
            <p className="dk-notes-lead">
              I build backends, the infrastructure they run on, and AI agents with guardrails and evals.
            </p>
            <p>
              I grew up in Tokyo, where my family still lives. These days I&apos;m on campus at BITS Pilani in
              Rajasthan, studying computer science (2024–2028).
            </p>
            <p>
              At BITS I ended up running the backend for our fests, Oasis and Apogee, with the Department of Visual
              Media. I also work on the university&apos;s own systems: the hostel allocation portal, the student
              welfare portal, an ERP and a complaints workflow.
            </p>
            <p>
              I like systems you can check from the code and the tests: explicit memory and cost budgets,
              checksummed persistence, benchmarks you can re-run, and eval sets with hard negatives instead of
              claims nobody measured.
            </p>
            <p className="dk-notes-cta">
              <a href={links.resume} target="_blank" rel="noopener">
                Resume (PDF)
              </a>
              <a href={links.mailto}>{links.email}</a>
            </p>
          </>
        )}
        {tab === "now.md" && (
          <>
            <h1>Right now</h1>
            <ul>
              <li>
                Leading APOGEE &apos;27 operations as a CoSTAAn. I was elected one of 9, from 1,100+ batchmates, to
                coordinate 70+ student bodies for the fest&apos;s 45th edition.
              </li>
              <li>Shipping internal campus portals at BITS Pilani.</li>
              <li>Building developer tooling and agents that come with their evals.</li>
              <li>Exploring agentic engineering and MLOps.</li>
            </ul>
            <h2>Before this</h2>
            <ul>
              <li>
                Summer 2026 at Vitalize Healthcare: backend in a NestJS monorepo on a FHIR-compliant schema, wired
                into India&apos;s ABDM network.
              </li>
              <li>
                Senior Analyst at The Wall Street Club since 2024: a Redis Streams pipeline for live trading
                strategies, and the club&apos;s recruitment platform.
              </li>
            </ul>
          </>
        )}
        {tab === "not-work.md" && (
          <>
            <h1>When I&apos;m not at a keyboard</h1>
            <ul>
              <li>Running, and the gym.</li>
              <li>Cooking.</li>
              <li>Planning trips, often more carefully than the trip needs.</li>
              <li>Finding new music.</li>
              <li>Hunting down deals on tech gadgets and clothes.</li>
            </ul>
            <p className="dk-notes-aside">
              Tokyo is three and a half hours ahead of Pilani. The clock widget is there so I stop doing the maths
              before calling home.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
