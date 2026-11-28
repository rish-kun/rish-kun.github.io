import Link from "next/link";

const concepts = [
  {
    href: "/c/fingerprints/",
    name: "Fingerprints",
    pitch:
      "Every project is a print drawn from its own commit history: one ring per month, heavy where I couldn't stop.",
  },
  {
    href: "/c/canvas/",
    name: "Infinite canvas",
    pitch:
      "My work laid out on a board you can pan and zoom: diagrams, benchmarks and sticky notes that get more detailed as you get closer.",
  },
  {
    href: "/c/kinetic/",
    name: "Kinetic",
    pitch:
      "One sentence about what I do, set in my commit history: a letter per month, heavier when I shipped more.",
  },
];

export default function Index() {
  return (
    <main
      className="mx-auto flex min-h-[100dvh] max-w-2xl flex-col justify-center px-6 py-16"
      style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
    >
      <p className="text-sm opacity-60">Round 4 · concepts 3</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Three ways my portfolio could open</h1>
      <ul className="mt-10 divide-y divide-current/10 border-y border-current/10">
        {concepts.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="group block py-6">
              <span className="text-xl font-medium underline-offset-4 group-hover:underline">
                {c.name}
              </span>
              <span className="ml-2 font-mono text-xs opacity-50">{c.href}</span>
              <span className="mt-1 block text-[15px] leading-relaxed opacity-75">{c.pitch}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
