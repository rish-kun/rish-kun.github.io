import type { Metadata } from "next";
import { CommitRecord, Ledger, type LedgerGroup, ProjectRow } from "@/components/projects";
import { PageHeader, Section } from "@/components/ui";
import { allProjects, projectGroups, projectsIntro } from "@/content/projects";
import { bundledTimeline } from "@/content/timeline";
import type { ProjectGroup, ProjectKind } from "@/content/types";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "Projects",
  description:
    "Everything I’ve built that I’d show: a team Claude Code usage tracker, a C++20 semantic cache, fest and campus backends for BITS Pilani, agents with evals, and my commit record.",
  path: "/projects/",
  image: "/og/projects.png",
});

const kinds: { id: ProjectKind; label: string }[] = [
  { id: "systems", label: "Systems" },
  { id: "tools", label: "Tools" },
  { id: "agents", label: "Agents" },
  { id: "campus", label: "Campus" },
];

const groupNotes: Partial<Record<ProjectGroup, string>> = {
  "start-here": "The two I’d show first.",
  "bits-pilani": "Private repositories, so these have no links.",
};

const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n: number) => COUNT_WORDS[n] ?? String(n);
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ProjectsPage() {
  const publicCount = allProjects.filter((p) => p.visibility === "public").length;
  const privateCount = allProjects.length - publicCount;

  const groups: LedgerGroup[] = projectGroups.map((g) => ({
    id: g.id,
    label: g.label,
    aside: groupNotes[g.id],
    rows: allProjects
      .filter((p) => p.group === g.id)
      .map((p) => ({
        slug: p.slug,
        kind: p.kind,
        node: <ProjectRow key={p.slug} project={p} featured={g.id === "start-here"} />,
      })),
  }));

  const jump = [...projectGroups.map((g) => ({ href: `#${g.id}`, label: g.label })), { href: "#record", label: "Commit record" }];

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <b className="font-semibold text-ink">Projects</b> · {capital(word(allProjects.length))} in all
          </>
        }
        title={projectsIntro.split(". ")[0] + "."}
        lede={
          <>
            Start with the first two. {capital(word(publicCount))} are public with code you can read;{" "}
            {word(privateCount)} are private and described without links. My commit record is at the end.
          </>
        }
        aside={
          <nav aria-label="On this page" className="max-w-[200px] text-[13px] leading-5">
            <ul role="list" className="space-y-1.5 border-t border-rule pt-3">
              {jump.map((j) => (
                <li key={j.href}>
                  <a href={j.href} className="text-ink-2 transition-colors duration-fast ease-site hover:text-accent">
                    {j.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        }
      />

      <Ledger groups={groups} kinds={kinds} />

      <Section
        id="record"
        label="Commit record"
        aside="Monthly commits across my public, private and organisation repositories, refreshed weekly from GitHub’s contributor stats. Private and organisation repositories are grouped by theme instead of named."
      >
        <CommitRecord initial={bundledTimeline} />
      </Section>
    </>
  );
}
