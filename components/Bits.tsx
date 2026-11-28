"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import type { Project } from "@/lib/content";

/** Marks its element `data-live` the first time it scrolls into view. CSS does the rest. */
export function Reveal({
  as: Tag = "div",
  className,
  children,
  id,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLive(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} id={id} className={className} data-reveal data-live={live || undefined}>
      {children}
    </Tag>
  );
}

export function Nav() {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const dark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* Private mode: the choice just lasts for this page. */
    }
  };

  return (
    <header className="nav" data-stuck={stuck}>
      <div className="wrap nav-in">
        <a href="#top" className="nav-name">
          Rishit Verma
        </a>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#more" className="hide-s">
            Projects
          </a>
          <a href="#about">About</a>
          <a href="/resume.pdf">Resume</a>
          <button type="button" className="theme" onClick={toggle} aria-label="Switch colour theme">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
              <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
            </svg>
          </button>
        </nav>
      </div>
    </header>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="mail">
      <a href={`mailto:${email}`} className="mail-link">
        {email}
      </a>
      <button
        type="button"
        className="chip"
        onClick={() => navigator.clipboard?.writeText(email).then(() => setCopied(true))}
      >
        <span className="swap" data-on={copied}>
          <span>Copy</span>
          <span aria-hidden={!copied}>Copied</span>
        </span>
        <span className="sr" aria-live="polite">
          {copied ? "Email address copied" : ""}
        </span>
      </button>
    </div>
  );
}

/** My two time zones: campus and home. Rendered after mount so the static HTML never lies. */
export function Clocks() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(t);
  }, []);
  const time = (zone: string) =>
    now
      ? new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone }).format(now)
      : "--:--";
  return (
    <dl className="clocks">
      <div>
        <dt>Pilani, where I study</dt>
        <dd className="num">{time("Asia/Kolkata")}</dd>
      </div>
      <div>
        <dt>Tokyo, where I grew up</dt>
        <dd className="num">{time("Asia/Tokyo")}</dd>
      </div>
    </dl>
  );
}

export function ProjectList({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="plist">
      {projects.map((p, i) => {
        const on = open === i;
        return (
          <li key={p.name} data-open={on}>
            <button
              type="button"
              className="plist-row"
              aria-expanded={on}
              aria-controls={`p-${i}`}
              onClick={() => setOpen(on ? -1 : i)}
            >
              <span className="plist-name">
                {p.name}
                {p.private && <span className="tag">Private</span>}
              </span>
              <span className="plist-sum">{p.summary}</span>
              <span className="plist-year num">{p.year}</span>
              <span className="plus" aria-hidden />
            </button>
            <div className="plist-body" id={`p-${i}`} role="region" aria-label={p.name} inert={!on}>
              <div>
                <div className="plist-in">
                  <p className="plist-sum-s">{p.summary}</p>
                  {p.details.map((d) => (
                    <p key={d}>{d}</p>
                  ))}
                  <p className="plist-meta">
                    <span className="num">{p.stack.join(" · ")}</span>
                    {p.links?.map((l) => (
                      <a key={l.href} href={l.href} className="link">
                        {l.label}
                      </a>
                    ))}
                    {p.private && <span>Private repository, no public link</span>}
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
