"use client";

import { useEffect, useRef } from "react";
import { links, projects } from "@/lib/site";

/* Splits a line into words so the scroll engine can light them one by one. */
function W({ children }: { children: string }) {
  return (
    <>
      {children.split(" ").map((w, i) => (
        <span className="w" key={i}>
          {w}{" "}
        </span>
      ))}
    </>
  );
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Key = { t: number; v: number[] };
// The sun: x%, y%, size in vmin, then r g b. t is scene index + scene progress.
const SUN: Key[] = [
  { t: 0.0, v: [70, 44, 50, 229, 62, 42] },
  { t: 0.3, v: [72, 40, 56, 229, 62, 42] },
  { t: 0.62, v: [26, 104, 34, 200, 48, 60] },
  { t: 0.74, v: [80, 118, 30, 240, 150, 50] },
  { t: 1.0, v: [78, 30, 26, 243, 166, 58] },
  { t: 1.5, v: [86, 16, 15, 246, 184, 80] },
  { t: 2.0, v: [84, 14, 12, 248, 196, 100] },
  { t: 2.6, v: [50, 20, 7, 252, 214, 130] },
  { t: 3.0, v: [50, 26, 2.4, 255, 224, 150] },
];
const BG_DARK: Key[] = [
  { t: 0, v: [20, 14, 34] },
  { t: 0.62, v: [30, 16, 44] },
  { t: 1, v: [38, 22, 14] },
  { t: 2, v: [14, 22, 20] },
  { t: 3, v: [11, 13, 17] },
  { t: 6, v: [11, 13, 17] },
];
const BG_LIGHT: Key[] = [
  { t: 0, v: [250, 236, 228] },
  { t: 0.62, v: [244, 226, 232] },
  { t: 1, v: [247, 232, 200] },
  { t: 2, v: [236, 242, 232] },
  { t: 3, v: [243, 242, 237] },
  { t: 6, v: [243, 242, 237] },
];

function keyed(keys: Key[], t: number): number[] {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const u = ease(clamp((t - a.t) / (b.t - a.t)));
  return a.v.map((v, j) => lerp(v, b.v[j], u));
}

const STEPS = [
  {
    n: "01",
    plate: "exact index",
    title: "The cheap check first.",
    body: "Normalise the prompt and look it up. Extra spaces and odd capitals don't fool it, and nothing gets embedded if the answer is already here.",
    stat: "HIT · 0.00 ms",
  },
  {
    n: "02",
    plate: "FlatVectorStore",
    title: "One straight line through memory.",
    body: "Every embedding lives in a single contiguous block of floats. A scan walks it front to back while NEON or AVX2 kernels do the dot products.",
    stat: "100,000 × 768 in ~10.9 ms",
    sub: "2.99× over scalar, about 26.3 GiB/s from 1,000 to 100,000 vectors",
  },
  {
    n: "03",
    plate: "GDS eviction",
    title: "A memory budget with opinions.",
    body: "Greedy-Dual-Size scores every entry by what it cost to generate. Slow, expensive answers stay. Big, cheap ones go first.",
    stat: "priority = inflation + cost / size",
  },
  {
    n: "04",
    plate: "snapshot",
    title: "It survives a restart.",
    body: "Warm state goes to disk as a versioned, CRC-32 checksummed snapshot: temp file, fsync, atomic rename. A corrupt snapshot is left alone, never overwritten.",
    stat: "CRC-32 · atomic rename",
  },
  {
    n: "05",
    plate: "eval harness",
    title: "And it has to prove it.",
    body: "190 labelled prompts in 25 clusters, 50 of them hard negatives like “sort a list in Python” vs “sort a list in C++”. It's why I don't quote a hit rate I can't back.",
    stat: "190 prompts · 25 clusters · 50 traps",
  },
];

const RAIL = [
  ["tokyo", "Tokyo"],
  ["fests", "Pilani"],
  ["now", "Now"],
  ["explode", "The cache"],
  ["shelf", "More work"],
  ["end", "Say hi"],
];

const NUMBERS: [string, string][] = [
  ["₹2 Cr+", "in fest revenue through it"],
  ["6,000+", "people registered"],
  ["50,000+", "QR entry requests, 100+ events"],
  ["50,000+", "food orders in real time"],
  ["10,000+", "emails that had to arrive"],
];

export default function Story() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")),
      { threshold: 0.2 },
    );
    el.querySelectorAll("[data-in]").forEach((n) => io.observe(n));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => io.disconnect();

    el.classList.add("st-live");
    const q = <T extends HTMLElement>(s: string, p: ParentNode = el) => Array.from(p.querySelectorAll<T>(s));
    const scenes = q("[data-scene]").map((s) => {
      const beats = q("[data-beat]", s).map((b) => ({
        el: b,
        span: Number(b.dataset.span || 1),
        words: q(".w", b),
        wd: q("[data-wdth]", b),
      }));
      const total = beats.reduce((n, b) => n + b.span, 0) || 1;
      let acc = 0;
      return {
        el: s,
        name: s.dataset.scene!,
        beats: beats.map((b) => {
          const a = acc / total;
          acc += b.span;
          return { ...b, a, b: acc / total };
        }),
      };
    });
    const sun = el.querySelector<HTMLElement>(".st-sun")!;
    const track = el.querySelector<HTMLElement>(".st-track");
    const stack = el.querySelector<HTMLElement>(".st-stack");
    const plates = q(".st-plate");
    const cards = q(".st-card");
    const rail = q(".st-rail a");
    const bar = el.querySelector<HTMLElement>(".st-bar i");
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const all = q("[data-scene], [data-rail]");

    let raf = 0;
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const frame = () => {
      raf = 0;
      let t = 0;
      const hold: { dot: { x: number; y: number } | null } = { dot: null };

      scenes.forEach((sc, si) => {
        const r = sc.el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const approach = clamp((vh * 0.92 - r.top) / (vh * 0.6));
        if (r.top <= 0) t = si + p;

        sc.beats.forEach((b, bi) => {
          const first = bi === 0;
          const last = bi === sc.beats.length - 1;
          const k = (p - b.a) / (b.b - b.a);
          const e = first ? 1 : clamp(k / 0.16);
          const x = last ? 1 : clamp((1 - k) / 0.16);
          const o = e * x;
          b.el.style.opacity = o.toFixed(3);
          b.el.style.transform = `translate3d(0, ${((1 - ease(e)) * 7 - (1 - ease(x)) * 7).toFixed(2)}vh, 0)`;
          b.el.style.visibility = o < 0.01 ? "hidden" : "visible";
          if (o < 0.01) return;
          const lit = first ? approach : clamp((k - 0.04) / 0.46);
          const n = b.words.length;
          for (let i = 0; i < n; i++) b.words[i].style.opacity = (0.16 + 0.84 * clamp(lit * (n + 2) - i)).toFixed(2);
          b.wd.forEach((w) => {
            const [from, to] = w.dataset.wdth!.split(",").map(Number);
            w.style.fontVariationSettings = `"wdth" ${lerp(from, to, ease(clamp(k))).toFixed(1)}`;
          });
        });

        if (sc.name === "fests" && track) {
          const b = sc.beats[1];
          const k = clamp((p - b.a) / (b.b - b.a));
          track.style.transform = `translate3d(${(vw * 0.72 - k * (track.scrollWidth + vw * 0.2)).toFixed(1)}px, 0, 0)`;
        }

        if (sc.name === "explode" && stack) {
          const open = ease(clamp((p - 0.08) / 0.12)) * (1 - ease(clamp((p - 0.93) / 0.07)));
          const stepF = (p - 0.2) / ((0.93 - 0.2) / STEPS.length);
          const step = p < 0.2 ? -1 : p >= 0.93 ? STEPS.length : Math.min(STEPS.length - 1, Math.floor(stepF));
          stack.style.setProperty("--open", open.toFixed(4));
          stack.style.setProperty("--spin", (lerp(52, 38, clamp(p * 1.1)) + Math.sin(p * 9) * 1.5).toFixed(2));
          plates.forEach((pl, i) => pl.toggleAttribute("data-on", i === step));
          stack.toggleAttribute("data-focus", step >= 0 && step < STEPS.length);
          cards.forEach((c, i) => c.toggleAttribute("data-on", i === step + 1));
          stack.style.setProperty("--scan", ((clamp(stepF - 1) * 2.999) % 1).toFixed(3));

          // The sun, now a single request, drops through the layers.
          const centers = plates.map((pl) => {
            const b = pl.getBoundingClientRect();
            return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
          });
          if (centers.length) {
            const above = { x: centers[0].x, y: centers[0].y - vh * 0.16 };
            if (step < 0) hold.dot = above;
            else if (step >= STEPS.length) hold.dot = centers[centers.length - 1];
            else {
              const from = step === 0 ? above : centers[step - 1];
              const u = ease(clamp((stepF - step) / 0.3));
              hold.dot = { x: lerp(from.x, centers[step].x, u), y: lerp(from.y, centers[step].y, u) };
            }
            if (r.top > 0 || r.bottom < vh) hold.dot = null;
          }
        }
      });

      // Sun and background follow the global timeline.
      const [sx, sy, ss, cr, cg, cb] = keyed(SUN, t);
      const vmin = Math.min(vw, vh) / 100;
      const past = scenes[scenes.length - 1].el.getBoundingClientRect().bottom;
      let x = (sx / 100) * vw;
      let y = (sy / 100) * vh;
      let size = ss * vmin;
      const dot = hold.dot;
      if (dot) {
        const u = clamp((t - 3) / 0.06);
        x = lerp(x, dot.x, u);
        y = lerp(y, dot.y, u);
        size = lerp(size, 16, u);
      }
      sun.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(size / 100).toFixed(4)})`;
      sun.style.setProperty("--c", `${cr | 0} ${cg | 0} ${cb | 0}`);
      sun.style.opacity = past < vh * 0.9 ? "0" : "1";
      sun.toggleAttribute("data-dot", !!dot);

      const [r, g, b] = keyed(dark.matches ? BG_DARK : BG_LIGHT, t);
      el.style.setProperty("--bg", `rgb(${r | 0} ${g | 0} ${b | 0})`);

      // Chapter rail + progress bar.
      let active = 0;
      all.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= vh * 0.5) active = i;
      });
      rail.forEach((a, i) => a.toggleAttribute("data-on", i === active));
      if (bar) bar.style.transform = `scaleX(${clamp(window.scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)})`;
    };

    const req = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      req();
    };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", onResize);
    dark.addEventListener("change", req);

    // Deep link: ?at=explode&p=0.4 jumps straight into a scene.
    const sp = new URLSearchParams(window.location.search);
    const at = scenes.find((s) => s.name === sp.get("at"));
    if (at) window.scrollTo(0, at.el.offsetTop + Number(sp.get("p") || 0) * (at.el.offsetHeight - vh));
    frame();

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", onResize);
      dark.removeEventListener("change", req);
    };
  }, []);

  const rest = projects.filter((p) => p.slug !== "semantic-cache");

  return (
    <div className="st-root" ref={root}>
      <div className="st-sun" aria-hidden>
        <i />
      </div>
      <div className="st-bar" aria-hidden>
        <i />
      </div>

      <header className="st-top">
        <a href="#tokyo" className="st-name">
          Rishit Verma
        </a>
        <nav aria-label="Main">
          <a href="#explode">Projects</a>
          <a href={links.resume} target="_blank" rel="noopener">
            Resume
          </a>
          <a href="#end">Contact</a>
        </nav>
      </header>

      <nav className="st-rail" aria-label="Chapters">
        {RAIL.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            <i aria-hidden />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      {/* ───── 1 · Tokyo ───── */}
      <section className="st-scene" data-scene="tokyo" id="tokyo" style={{ ["--len" as string]: 3.4 }}>
        <div className="st-stick">
          <div className="st-beat st-hero" data-beat>
            <p className="st-lg">I grew up in</p>
            <h1 className="st-mega" data-wdth="100,150">
              Tokyo.
            </h1>
            <p className="st-lede">
              I&apos;m Rishit. I build backends, the infrastructure they run on, and AI agents with guardrails and
              evals. This is how I got here.
              <span className="st-skip">
                Scroll, or skip to <a href="#explode">the work</a> · <a href={links.resume}>my resume</a>
              </span>
            </p>
          </div>
          <div className="st-beat" data-beat>
            <p className="st-xl">
              <W>My family still lives there.</W>
            </p>
            <p className="st-sub">
              <W>Tokyo is three and a half hours ahead of where I am now, so I do the maths before I call home.</W>
            </p>
          </div>
          <div className="st-beat" data-beat>
            <p className="st-lg">
              <W>Now I&apos;m on campus at</W>
            </p>
            <p className="st-mega st-mega-2" data-wdth="150,62">
              BITS Pilani,
            </p>
            <p className="st-xl">
              <W>in Rajasthan.</W>
            </p>
            <p className="st-sub">
              <W>Computer science, 2024 to 2028.</W>
            </p>
          </div>
        </div>
      </section>

      {/* ───── 2 · Fests ───── */}
      <section className="st-scene" data-scene="fests" id="fests" style={{ ["--len" as string]: 4.6 }}>
        <div className="st-stick">
          <div className="st-beat" data-beat>
            <p className="st-xl">
              <W>At BITS I ended up running the backend for our fests.</W>
            </p>
            <p className="st-sub">
              <W>Oasis and Apogee, with the Department of Visual Media. Registration, payments, QR entry, food ordering.</W>
            </p>
          </div>
          <div className="st-beat st-numbers" data-beat data-span="2">
            <p className="st-kicker">What that looked like</p>
            <div className="st-track">
              {NUMBERS.map(([n, l], i) => (
                <div key={i} className="st-num">
                  <b>{n}</b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="st-beat" data-beat>
            <p className="st-lg">
              <W>I also work on the university&apos;s own systems.</W>
            </p>
            <p className="st-xl">
              <W>Hostel allocation for 5,000+ students,</W>
            </p>
            <p className="st-sub">
              <W>which I modelled as a multiple-knapsack problem. After that, the student welfare portal, an ERP and a complaints workflow.</W>
            </p>
          </div>
        </div>
      </section>

      {/* ───── 3 · Now ───── */}
      <section className="st-scene" data-scene="now" id="now" style={{ ["--len" as string]: 2.8 }}>
        <div className="st-stick">
          <div className="st-beat" data-beat>
            <p className="st-lg">
              <W>Now I build</W>
            </p>
            <p className="st-mega st-mega-2" data-wdth="60,128">
              agents
            </p>
            <p className="st-xl">
              <W>that come with guardrails and evals.</W>
            </p>
          </div>
          <div className="st-beat" data-beat>
            <p className="st-xl">
              <W>And the infrastructure they run on.</W>
            </p>
            <p className="st-sub">
              <W>Here is one piece of it. Keep scrolling and it comes apart.</W>
            </p>
          </div>
        </div>
      </section>

      {/* ───── 4 · semantic-cache, exploded ───── */}
      <section className="st-scene st-explode" data-scene="explode" id="explode" style={{ ["--len" as string]: 7 }}>
        <div className="st-stick">
          <div className="st-stage">
            <div className="st-stack" aria-hidden>
              <div className="st-iso">
                {STEPS.map((s, i) => (
                  <div className="st-plate" key={s.n} data-kind={i} style={{ ["--i" as string]: i }}>
                    <div className="st-plate-art">
                      {i === 0 && Array.from({ length: 36 }, (_, k) => <u key={k} data-hit={k === 15 || undefined} />)}
                      {i === 1 && <i className="st-beam" />}
                      {i === 2 &&
                        [0.95, 0.82, 0.74, 0.6, 0.52, 0.44, 0.33, 0.25, 0.14].map((h, k) => (
                          <u key={k} style={{ ["--h" as string]: h }} data-evict={k === 8 || undefined} />
                        ))}
                      {i === 3 && (
                        <>
                          <u data-head />
                          {Array.from({ length: 7 }, (_, k) => (
                            <u key={k} style={{ ["--w" as string]: 0.5 + ((k * 37) % 50) / 100 }} />
                          ))}
                          <b>CRC</b>
                        </>
                      )}
                      {i === 4 && Array.from({ length: 25 }, (_, k) => <u key={k} data-neg={k % 4 === 1 || undefined} />)}
                    </div>
                    <span className="st-plate-tag">
                      {s.n} {s.plate}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="st-cards">
              <article className="st-card" data-on>
                <p className="st-kicker">Flagship · C++20 · 2026</p>
                <h2 className="st-card-h st-card-name">semantic-cache</h2>
                <p>
                  A cache that sits in front of an LLM API. Ask it something it has already answered and the model
                  never gets called. From the outside it&apos;s one small binary.
                </p>
                <p className="st-card-hint">Scroll to take it apart ↓</p>
              </article>
              {STEPS.map((s) => (
                <article className="st-card" key={s.n}>
                  <p className="st-kicker">
                    {s.n} / 05 · {s.plate}
                  </p>
                  <h2 className="st-card-h">{s.title}</h2>
                  <p>{s.body}</p>
                  <p className="st-stat">{s.stat}</p>
                  {s.sub && <p className="st-stat-sub">{s.sub}</p>}
                </article>
              ))}
              <article className="st-card">
                <p className="st-kicker">semantic-cache · back in one piece</p>
                <h2 className="st-card-h">Every number here is one you can re-run.</h2>
                <p>
                  The benchmarks, the eval fixtures and the snapshot format are all in the repo. So is the part
                  where the embedding models didn&apos;t clear my bar.
                </p>
                <a className="st-cta" href="https://github.com/rish-kun/semantic-cache" target="_blank" rel="noopener">
                  Read the code ↗
                </a>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* ───── 5 · the rest ───── */}
      <section className="st-shelf" id="shelf" data-rail>
        <p className="st-kicker" data-in>
          More I&apos;ve built
        </p>
        <ul>
          {rest.map((p) => (
            <li key={p.slug} data-in>
              <a
                href={p.github ?? "#end"}
                {...(p.github ? { target: "_blank", rel: "noopener" } : {})}
                aria-label={p.name}
              >
                <span className="st-shelf-y">{p.year}</span>
                <span className="st-shelf-n">{p.name}</span>
                <span className="st-shelf-l">{p.line}</span>
                <span className="st-shelf-t">{p.privateRepo ? "private · ask me about it" : `${p.stack.slice(0, 3).join(" · ")} ↗`}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="st-shelf-note" data-in>
          In the full site each of these gets its own taken-apart scene, like the cache above.
        </p>
      </section>

      {/* ───── 6 · end ───── */}
      <section className="st-end" id="end" data-rail>
        <div className="st-end-sun" aria-hidden />
        <p className="st-lg" data-in>
          That&apos;s the story so far.
        </p>
        <h2 className="st-mega" data-in>
          Say hi.
        </h2>
        <a className="st-mail" href={links.mailto} data-in>
          {links.email}
        </a>
        <p className="st-end-links" data-in>
          <a href={links.resume} target="_blank" rel="noopener">
            Resume (PDF)
          </a>
          <a href={links.github} target="_blank" rel="noopener">
            GitHub
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener">
            LinkedIn
          </a>
        </p>
      </section>
    </div>
  );
}
