import Link from "next/link";
import { flagships, highlights, projects } from "@/content/projects";
import { Arrow, Meta, Section, SectionHeader } from "@/components/ui";
import { stills } from "@/components/stills";

/** "SIMD (NEON / AVX2)" → "SIMD", so the caption rail stays on one line. */
const short = (s: string) => s.replace(/\s*\(.*\)$/, "");

/** Two flagship stills with captions, then the highlighted project as a quiet row. */
export function SelectedWork() {
  return (
    <Section labelledBy="work-h">
      <SectionHeader
        id="work-h"
        label="Selected work"
        lead="Two things I’d show you first."
        rest="Then the backend two fests ran on."
        copy="A team usage tracker in Rust and Go, and a semantic cache in C++20 with SIMD search. Each frame shows how the system works."
        more={{ href: "/projects/", label: `All ${projects.length} projects` }}
      />

      {flagships.map((p, i) => {
        const StillFor = stills[p.slug];
        return (
          <Link key={p.slug} className="work-item reveal" href={`/projects/${p.slug}/`}>
            {StillFor ? <StillFor /> : null}
            <div className="cap grid12">
              <Meta>
                {String(i + 1).padStart(2, "0")} · {p.year} · {p.stack.slice(0, 3).map(short).join(", ")}
              </Meta>
              <div className="cap-body">
                <h3>
                  {p.name} {p.alias ? <small>{p.alias}</small> : null}
                </h3>
                <p>{p.short ?? p.summary}</p>
              </div>
              <span className="more">
                Read how it works <Arrow />
              </span>
            </div>
          </Link>
        );
      })}

      {highlights.map((p, i) => (
        <Link key={p.slug} className="third grid12 reveal" href={`/projects/${p.slug}/`}>
          <Meta>
            {String(flagships.length + i + 1).padStart(2, "0")} · {p.year} · {p.stack[0]}
            {p.visibility === "private" ? " · private" : ""}
          </Meta>
          <div className="third-body">
            <h3>
              {p.name} <Arrow />
            </h3>
            <p>{p.short ?? p.summary}</p>
          </div>
          <ul>
            {p.numbers.slice(0, 3).map((n) => (
              <li key={n.label}>
                {n.value}
                <span>{n.label}</span>
              </li>
            ))}
          </ul>
        </Link>
      ))}
    </Section>
  );
}
