"use client";

import { rootProps, useEnv } from "@/lib/env";
import { ALSO_BUILT, LINKS } from "@/lib/me";
import CacheDemo from "./CacheDemo";
import TrackerDemo from "./TrackerDemo";

export default function TryIt() {
  const env = useEnv();
  return (
    <div className="theme-root c-try" {...rootProps(env)}>
      <header className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/avatar.jpeg" alt="Rishit Verma" className="h-7 w-7 rounded-full object-cover" />
        <span className="text-[14.5px] font-semibold">Rishit Verma</span>
        <nav className="ml-auto flex items-center gap-1 text-[13.5px] font-medium">
          <a href="#tracker" className="hidden rounded-full px-3 py-1.5 hover:bg-chip sm:block">claude-tracker</a>
          <a href="#more" className="hidden rounded-full px-3 py-1.5 hover:bg-chip sm:block">More work</a>
          <a href={LINKS.resume} className="rounded-full px-3 py-1.5 hover:bg-chip">Resume</a>
          <a href={LINKS.email} className="rounded-full bg-ink px-3.5 py-1.5 text-paper">Email me</a>
        </nav>
      </header>

      <main className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        {/* ── hero: semantic-cache, running ── */}
        <section className={env?.shot === "tracker" ? "hidden" : "pt-4 lg:pt-8"} aria-label="semantic-cache, live">
          <CacheDemo env={env} />
          <div className="mt-6 grid gap-x-8 gap-y-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["10.9 ms", "to scan 100,000 vectors of 768 dimensions with my NEON kernel. 2.99× the scalar loop."],
              ["1 block", "of contiguous floats holds every embedding, so the scan walks memory in a straight line."],
              ["GDS", "eviction keeps answers that were slow or expensive to generate, ahead of large cheap ones."],
              ["CRC-32", "snapshots, written to a temp file and renamed atomically. A corrupt one is never overwritten."],
            ].map(([n, t]) => (
              <div key={n}>
                <p className="font-mono text-[19px] font-semibold tracking-tight">{n}</p>
                <p className="mt-1 text-[13.5px] leading-snug text-mute">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[14px]">
            The real one is C++20.{" "}
            <a href={LINKS.cache} className="font-semibold text-acc underline underline-offset-4">
              Read semantic-cache on GitHub ↗
            </a>
          </p>
        </section>

        {/* ── claude-tracker ── */}
        <section id="tracker" className="scroll-mt-6 pt-20 lg:pt-28">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end">
            <h2 className="text-[clamp(30px,4.6vw,48px)] font-semibold leading-[1.04] tracking-[-0.03em]">
              I track my team&apos;s Claude Code usage. <span className="text-acc">Only the counts leave.</span>
            </h2>
            <p className="text-[16px] leading-[1.5]">
              claude-tracker is a Rust CLI, a Go API on Postgres and a React dashboard, for a team that shares Claude
              subscriptions. Type a prompt into the terminal and watch what crosses the line.
            </p>
          </div>
          <div className="mt-7">
            <TrackerDemo env={env} />
          </div>
          <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3">
            {[
              ["A plugin gates the work", "Claude Code won't start a session until you've signed in, and it syncs after every turn."],
              ["Revoked means now", "An admin revokes a device from the dashboard and the server rejects its token at once."],
              ["Four parts, all in CI", "Go against Postgres 17, cargo test, Vitest and the plugin tests run on every push. Releases ship four binaries with SHA-256 checksums."],
            ].map(([h, t]) => (
              <div key={h}>
                <p className="text-[15.5px] font-semibold">{h}</p>
                <p className="mt-1 text-[13.5px] leading-snug text-mute">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[14px] font-semibold">
            <a href={LINKS.tracker} className="text-acc underline underline-offset-4">claude-tracker on GitHub ↗</a>
            <a href={LINKS.trackerLive} className="text-acc underline underline-offset-4">Live dashboard ↗</a>
          </p>
          <p className="mt-2 font-mono text-[10.5px] text-mute">
            A re-enactment in your browser. Nothing you type is sent anywhere; token counts here are estimated from
            length, where the real CLI reads exact counts from the transcript.
          </p>
        </section>

        {/* ── the rest of the site, hinted ── */}
        <section id="more" className="scroll-mt-6 pt-20 lg:pt-28">
          <h2 className="text-[clamp(26px,3.6vw,38px)] font-semibold leading-tight tracking-[-0.03em]">
            More I&apos;ve built. Each would get its own demo.
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ALSO_BUILT.map((p) => (
              <li key={p.name} className="rounded-xl border border-line bg-panel p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[16.5px] font-semibold">
                    {p.href ? (
                      <a href={p.href} className="hover:text-acc">
                        {p.name} ↗
                      </a>
                    ) : (
                      p.name
                    )}
                  </h3>
                  <span className="shrink-0 rounded border border-line px-1.5 font-mono text-[9.5px] text-mute">demo to come</span>
                </div>
                <p className="mt-1.5 text-[14px] leading-snug text-mute">{p.line}</p>
                <p className="mt-2.5 font-mono text-[10.5px] text-mute">{p.stack}</p>
              </li>
            ))}
          </ul>

          <div className="mt-14 grid gap-8 border-t border-line pt-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="max-w-[60ch]">
              <h2 className="text-[22px] font-semibold tracking-tight">And me</h2>
              <p className="mt-2 text-[16px] leading-[1.55]">
                I grew up in Tokyo, where my family still lives, and now I&apos;m on campus at BITS Pilani in Rajasthan.
                I run the backends for our fests with DVM, I&apos;m leading APOGEE &apos;27 as a CoSTAAn, and right now
                I&apos;m exploring agentic engineering and MLOps. Away from the keyboard it&apos;s running, the gym,
                cooking, planning trips and finding new music.
              </p>
            </div>
            <div className="flex flex-col gap-1.5 text-[15px] font-semibold">
              <a href={LINKS.email} className="text-acc">{LINKS.emailText}</a>
              <a href={LINKS.github} className="hover:text-acc">GitHub ↗</a>
              <a href={LINKS.linkedin} className="hover:text-acc">LinkedIn ↗</a>
              <a href={LINKS.resume} className="hover:text-acc">Resume (PDF)</a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
