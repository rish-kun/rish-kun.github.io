import type { Metadata } from "next";
import { featuredProjects, otherProjects, projectHref, projects, type ProjectStrand } from "@/content/projects";
import { site, timelineUrl } from "@/content/site";
import { A, Dateline, PageHeader, Section } from "@/components/ui";
import { CommitTimeline } from "@/components/projects/CommitTimeline";
import { Flagship } from "@/components/projects/Flagship";
import { ProjectLedger } from "@/components/projects/ProjectLedger";
import { bundledTimeline, foldMonths, fromFirstCommit } from "@/lib/timeline";
import s from "@/components/projects/projects.module.css";

const title = "Projects";
const description =
  "Selected systems work, developer tools, and AI agents: claude-tracker, semantic-cache, production backends for BITS Pilani, and my commit history.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects/" },
  openGraph: {
    title: `${title} — ${site.name}`,
    description,
    url: "/projects/",
    type: "website",
    siteName: site.name,
    locale: "en",
    images: [{ url: "/og/projects.png", width: 1200, height: 630, alt: "Projects — Rishit Verma" }],
  },
  twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description, images: ["/og/projects.png"] },
};

const STRANDS: ProjectStrand[] = ["Backend", "Infrastructure", "AI agents"];

export default function ProjectsPage() {
  const flagships = featuredProjects();
  const rest = otherProjects();
  const months = fromFirstCommit(foldMonths(bundledTimeline.months));

  // Sections are numbered in order and close up if one is empty.
  const numbers = ["01", "02", "03"];
  const next = () => numbers.shift() as string;
  const nFlag = flagships.length > 0 ? next() : null;
  const nRest = rest.length > 0 ? next() : null;
  const nCommits = next();

  const contents = [
    nFlag ? { n: nFlag, label: "Flagships", href: "#flagships", count: String(flagships.length) } : null,
    nRest ? { n: nRest, label: flagships.length > 0 ? "The rest" : "All projects", href: "#rest", count: String(rest.length) } : null,
    { n: nCommits, label: "Commit history", href: "#commits", count: "" },
  ].filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        right={`${projects.length} projects · ${projects.filter((p) => p.visibility === "public").length} public`}
      />
      <PageHeader
        kicker="Projects"
        title={
          <>
            Systems work, developer tools, and <em>AI agents</em>.
          </>
        }
        standfirst={
          <p>
            Things I have built and run. Start with the first two; the private ones are described without links.
          </p>
        }
        margin={
          <nav aria-label="On this page" className="md:max-w-[220px]">
            <ol className={s.toc}>
              {contents.map((c) => (
                <li key={c.href}>
                  <A href={c.href}>
                    <span className="mono" aria-hidden="true">
                      {c.n}
                    </span>
                    {c.label}
                    <span className="mono">{c.count}</span>
                  </A>
                </li>
              ))}
            </ol>
          </nav>
        }
      />

      {nFlag ? (
        <Section id="flagships" number={nFlag} title="Flagships" note="The two I would show you first.">
          {flagships.map((p, i) => (
            <Flagship key={p.slug} project={p} figure={`Fig. ${i + 1}`} />
          ))}
        </Section>
      ) : null}

      {nRest ? (
        <Section
          id="rest"
          number={nRest}
          title={flagships.length > 0 ? "The rest" : "All projects"}
          note="Production systems, agents and apps. Private work has no link."
        >
          <ProjectLedger
            strands={STRANDS}
            items={rest.map((p) => ({
              slug: p.slug,
              href: projectHref(p.slug),
              title: p.title,
              year: p.year,
              kind: p.kind,
              strands: p.strands,
              summary: p.summary,
              stack: p.stack,
              isPrivate: p.visibility === "private",
            }))}
          />
        </Section>
      ) : null}

      <Section
        id="commits"
        number={nCommits}
        title="Commit history"
        note="Every repository I commit to, by month."
      >
        <p className="standfirst mb-8 max-w-[34em] text-ink-2">
          Monthly commits across my public, private and organisation repositories, refreshed weekly from GitHub’s
          contributor stats.
        </p>
        <CommitTimeline initial={months} generatedAt={bundledTimeline.generatedAt} src={timelineUrl} />
        <p className="mt-8 max-w-[62ch] border-t border-rule pt-3 text-xs text-ink-3">
          Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories
          with more than 10,000 commits.
        </p>
      </Section>
    </>
  );
}
