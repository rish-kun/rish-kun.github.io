import Link from "next/link";

const CONCEPTS = [
  {
    href: "/c/ask/",
    name: "Ask me",
    pitch: "The homepage is a conversation with me. Scripted answers stream in and open diagrams, code and benchmarks beside the chat.",
    shows: "semantic-cache",
  },
  {
    href: "/c/trace/",
    name: "Trace",
    pitch: "GET /rishit as a distributed-trace waterfall. My life and work are the spans; a project span opens into how the system runs.",
    shows: "semantic-cache",
  },
  {
    href: "/c/try/",
    name: "Try it",
    pitch: "The hero is my work, running. Type a prompt and watch the cache look it up, then watch what leaves a machine running cctrack.",
    shows: "semantic-cache, then claude-tracker",
  },
];

export default function Home() {
  return (
    <div className="theme-root c-index" style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <main className="mx-auto max-w-[760px] px-4 py-16 sm:px-6 sm:py-24">
        <p className="font-mono text-[12px] text-mute">Round 4 · concepts-1 · three prototypes</p>
        <h1 className="mt-3 text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
          Three ways my homepage could work.
        </h1>
        <ul className="mt-10 grid gap-3">
          {CONCEPTS.map((c, i) => (
            <li key={c.href}>
              <Link
                href={c.href}
                className="group block rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-ink"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[22px] font-semibold tracking-tight">
                    <span className="mr-2 font-mono text-[13px] text-mute">0{i + 1}</span>
                    {c.name}
                  </h2>
                  <span className="font-mono text-[12px] text-acc group-hover:underline">{c.href} →</span>
                </div>
                <p className="mt-2 text-[15.5px] leading-snug">{c.pitch}</p>
                <p className="mt-2 font-mono text-[11px] text-mute">flagship shown: {c.shows}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 font-mono text-[11px] leading-relaxed text-mute">
          Add ?theme=dark or ?theme=light to any concept to override the system theme, and ?still=1 to see it without
          motion.
        </p>
      </main>
    </div>
  );
}
