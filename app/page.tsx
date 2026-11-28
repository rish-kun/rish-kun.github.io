import Link from "next/link";
import "./index.css";

const concepts = [
  {
    href: "/c/desktop/",
    n: "01",
    name: "My desktop",
    pitch:
      "The site is my computer: draggable windows, a terminal replaying real cctrack output, and projects that open as rich windows.",
    flagship: "claude-tracker",
  },
  {
    href: "/c/scrapbook/",
    n: "02",
    name: "Scrapbook",
    pitch:
      "A desk of paper artifacts you can pick up: a claim-ledger receipt, a fest ticket stub, and a benchmark printout that re-runs in your browser.",
    flagship: "semantic-cache",
  },
  {
    href: "/c/story/",
    n: "03",
    name: "Story scroll",
    pitch:
      "Tokyo to Pilani to agents, told in first person with kinetic type, ending in a cache that takes itself apart as you scroll.",
    flagship: "semantic-cache",
  },
];

export default function Index() {
  return (
    <main className="ix">
      <header>
        <p className="ix-kicker">Round 4 · concepts-2</p>
        <h1>Three ways my site could feel.</h1>
        <p className="ix-sub">
          Each is a first screen plus one flagship project, built to final quality. Pick the one that
          feels most like me.
        </p>
      </header>
      <ol>
        {concepts.map((c) => (
          <li key={c.href}>
            <Link href={c.href}>
              <span className="ix-n">{c.n}</span>
              <span className="ix-body">
                <span className="ix-name">{c.name}</span>
                <span className="ix-pitch">{c.pitch}</span>
                <span className="ix-meta">
                  {c.href} · shows {c.flagship}
                </span>
              </span>
              <span className="ix-go" aria-hidden>
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
