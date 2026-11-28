// PLACEHOLDER — stage 2 (P) replaces this file with the designed project page.
import type { Metadata } from "next";
import { getProject, projects } from "@/content/projects";
import { Dateline, MetaLine, PageHeader, Prose, QuietLink, RichText, Section, Stats } from "@/components/ui";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  return { title: p.title, description: p.summary, alternates: { canonical: `/projects/${p.slug}/` } };
}

export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Projects", href: "/projects/" }, { label: p.title }]}
        right={p.year}
      />
      <PageHeader
        kicker={p.kind}
        title={p.title}
        standfirst={
          <p>
            <RichText>{p.deck}</RichText>
          </p>
        }
      >
        <MetaLine className="mt-5" items={[...p.stack]} />
      </PageHeader>
      <Section id="how" title="How it works">
        <Prose>
          {p.how.map((para, i) => (
            <p key={i}>
              <RichText>{para}</RichText>
            </p>
          ))}
        </Prose>
        <Stats items={p.stats} className="mt-10" />
        <p className="mt-8 flex flex-wrap gap-x-6 text-sm">
          {p.links.length > 0
            ? p.links.map((l) => (
                <QuietLink key={l.href} href={l.href}>
                  {l.label}
                </QuietLink>
              ))
            : "Private — no public link."}
        </p>
      </Section>
    </>
  );
}
