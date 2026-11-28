"use client";

import { useEffect, useRef, useState } from "react";
import { links, projects, relTime } from "@/lib/site";
import type { OsApi } from "../Desktop";

type Line = { k: "cmd" | "out" | "dim" | "ok" | "err"; t: string; href?: string };

// Output formats below are copied from the real CLI (apps/cli/src/main.rs, cctrack 0.3.0).
const REDACTED = "██████@████████";
const STATUS: Line[] = [
  { k: "out", t: `cctrack: logged in as ${REDACTED} (https://claude-tracker-inky.vercel.app)` },
  { k: "out", t: `Claude account: ${REDACTED} (claude_pro / default_claude_ai)` },
];
const SYNC: Line[] = [
  { k: "ok", t: "cctrack: sent 48 entries (48 new, 0 already recorded)" },
  { k: "out", t: "cctrack: updated 1 session titles" },
];

const HELP: Line[] = [
  { k: "dim", t: "things that work here:" },
  { k: "out", t: "  ls                 list my projects" },
  { k: "out", t: "  open <project>     open one in a window (try: open claude-tracker)" },
  { k: "out", t: "  cctrack status     the CLI I wrote, replayed (also: sync, whoami)" },
  { k: "out", t: "  git log            my latest public pushes, live from GitHub" },
  { k: "out", t: "  whoami · resume · contact · clear" },
];

const BOOT: { cmd: string; out: Line[] }[] = [
  { cmd: "cctrack status", out: STATUS },
  { cmd: "cctrack sync", out: SYNC },
];

const CHIPS = ["open claude-tracker", "git log", "ls", "whoami"];

export default function Terminal({ api }: { api: OsApi }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [typing, setTyping] = useState("");
  const [booted, setBooted] = useState(false);
  const [value, setValue] = useState("");
  const hist = useRef<string[]>([]);
  const hi = useRef(-1);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setLines(BOOT.flatMap((b) => [{ k: "cmd", t: b.cmd } as Line, ...b.out]));
      setBooted(true);
      return;
    }
    let dead = false;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      await wait(650);
      for (const b of BOOT) {
        for (let i = 1; i <= b.cmd.length; i++) {
          if (dead) return;
          setTyping(b.cmd.slice(0, i));
          await wait(38 + ((i * 17) % 40));
        }
        await wait(260);
        if (dead) return;
        setTyping("");
        setLines((l) => [...l, { k: "cmd", t: b.cmd }]);
        await wait(b.cmd.endsWith("sync") ? 620 : 180);
        for (const o of b.out) {
          if (dead) return;
          setLines((l) => [...l, o]);
          await wait(90);
        }
        await wait(420);
      }
      if (!dead) setBooted(true);
    })();
    return () => {
      dead = true;
    };
  }, []);

  useEffect(() => {
    const s = scroller.current;
    if (s) s.scrollTop = s.scrollHeight;
  }, [lines, typing, booted]);

  const print = (more: Line[]) => setLines((l) => [...l, ...more]);

  const run = async (raw: string) => {
    const cmd = raw.trim();
    print([{ k: "cmd", t: cmd }]);
    if (!cmd) return;
    hist.current.unshift(cmd);
    hi.current = -1;
    const [head, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");

    switch (head) {
      case "help":
        return print(HELP);
      case "clear":
        return setLines([]);
      case "ls":
      case "projects":
        return print([
          ...projects.map((p) => ({
            k: "out" as const,
            t: `  ${p.slug.padEnd(16)} ${p.flagship ? "★" : " "} ${p.privateRepo ? "(private) " : ""}${p.stack.slice(0, 3).join(", ")}`,
          })),
          { k: "dim", t: "open one with: open <name>" },
        ]);
      case "open": {
        if (arg === "resume") return api.open("resume");
        const p = projects.find((x) => x.slug === arg || x.alias === arg || x.slug.startsWith(arg));
        if (!arg || !p) return print([{ k: "err", t: `open: no project called "${arg}". Try ls.` }]);
        api.open(`project:${p.slug}`);
        return print([{ k: "dim", t: `opening ~/projects/${p.slug} …` }]);
      }
      case "cctrack":
        if (rest[0] === "status") return print(STATUS);
        if (rest[0] === "sync") return print(SYNC);
        if (rest[0] === "whoami")
          return print([{ k: "out", t: `Rishit Verma <${REDACTED}> on https://claude-tracker-inky.vercel.app` }]);
        if (rest[0] === "--version" || rest[0] === "-V") return print([{ k: "out", t: "cctrack 0.3.0" }]);
        return print([
          { k: "out", t: "Track Claude Code usage for your team" },
          { k: "out", t: "Usage: cctrack <status|sync|whoami|--version>" },
          { k: "dim", t: "(the real one also has login, logout, proxy, hook and upload)" },
        ]);
      case "whoami":
        return print([
          { k: "out", t: "rishit: grew up in Tokyo, now on campus at BITS Pilani (CS, 2024–2028)." },
          { k: "out", t: "I build backends, the infrastructure they run on," },
          { k: "out", t: "and AI agents with guardrails and evals." },
        ]);
      case "resume":
        api.open("resume");
        return print([{ k: "dim", t: "opening resume.pdf in a new tab …" }]);
      case "contact":
      case "mail":
        return print([
          { k: "out", t: links.email, href: links.mailto },
          { k: "out", t: "github.com/rish-kun", href: links.github },
          { k: "out", t: "linkedin.com/in/rish-kun", href: links.linkedin },
        ]);
      case "git": {
        if (rest[0] !== "log") return print([{ k: "err", t: "git: only `git log` is wired up here" }]);
        print([{ k: "dim", t: "fetching api.github.com/users/rish-kun/events/public …" }]);
        try {
          const r = await fetch(links.events);
          if (!r.ok) throw new Error();
          const evs: { type: string; repo: { name: string }; created_at: string; payload: { ref?: string } }[] = await r.json();
          const pushes = evs.filter((e) => e.type === "PushEvent").slice(0, 6);
          if (!pushes.length) return print([{ k: "dim", t: "no public pushes in the recent window" }]);
          return print(
            pushes.map((e) => ({
              k: "out" as const,
              t: `  ${relTime(e.created_at).padEnd(9)} ${e.repo.name}${e.payload.ref ? `  (${e.payload.ref.replace("refs/heads/", "")})` : ""}`,
              href: `https://github.com/${e.repo.name}`,
            })),
          );
        } catch {
          return print([{ k: "err", t: "couldn't reach GitHub right now. The pushes are still happening, promise." }]);
        }
      }
      case "sudo":
        return print([{ k: "err", t: "rishit is not in the sudoers file. This incident will be reported to DVM." }]);
      case "date":
        return print([{ k: "out", t: new Date().toString() }]);
      default:
        return print([{ k: "err", t: `zsh: command not found: ${head}. Try help.` }]);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      hi.current = Math.min(hist.current.length - 1, hi.current + 1);
      if (hist.current[hi.current]) setValue(hist.current[hi.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hi.current = Math.max(-1, hi.current - 1);
      setValue(hi.current < 0 ? "" : hist.current[hi.current]);
    }
  };

  return (
    <div className="dk-term" onClick={() => booted && input.current?.focus({ preventScroll: true })}>
      <div className="dk-term-out" ref={scroller}>
        <p className="dk-t-dim">Last login: on a laptop in Pilani · replaying real output from the CLI I wrote</p>
        {lines.map((l, i) =>
          l.k === "cmd" ? (
            <p key={i}>
              <span className="dk-prompt">rishit@pilani ~ %</span> {l.t}
            </p>
          ) : (
            <p key={i} className={`dk-t-${l.k}`}>
              {l.href ? (
                <a href={l.href} target="_blank" rel="noopener">
                  {l.t}
                </a>
              ) : (
                l.t
              )}
            </p>
          ),
        )}
        <p className="dk-term-live">
          <span className="dk-prompt">rishit@pilani ~ %</span>{" "}
          {booted ? (
            <>
              <span>{value}</span>
              <i className="dk-caret" />
              {!value && <span className="dk-t-hint">type help, or tap a command below</span>}
              <input
                ref={input}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKey}
                aria-label="Terminal input"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </>
          ) : (
            <>
              <span>{typing}</span>
              <i className="dk-caret" />
            </>
          )}
        </p>
      </div>
      <div className="dk-term-chips">
        {CHIPS.map((c) => (
          <button
            key={c}
            disabled={!booted}
            onClick={(e) => {
              e.stopPropagation();
              run(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
