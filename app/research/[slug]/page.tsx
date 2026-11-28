import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  A,
  ArrowLink,
  BackLink,
  Evidence,
  Facts,
  Margin,
  Measure,
  PageHeader,
  Prose,
  Row,
  Rows,
  Section,
  StatusDot,
  Tags,
  Wide,
  enter,
} from "@/components/ui";
import { Toc, TocDisclosure, tocOf } from "@/components/research";
import { getProject } from "@/content/projects";
import { getResearch, research, type ResearchMeta } from "@/content/research";
import { cn, formatDate, yearOf } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

/**
 * A static export refuses a dynamic route with no pages, so with zero entries
 * this emits one placeholder path, which renders the site's 404.
 */
const NO_ENTRIES = [{ slug: "none-yet" }];

export function generateStaticParams() {
  return research.length > 0 ? research.map((e) => ({ slug: e.meta.slug })) : NO_ENTRIES;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  if (!entry) return {};
  const { meta } = entry;
  const url = `/research/${meta.slug}/`;
  return {
    title: meta.title,
    description: meta.summary,
    keywords: meta.tags,
    alternates: { canonical: url },
    openGraph: { title: meta.title, description: meta.summary, url, type: "article", tags: meta.tags },
  };
}

function NeighbourRow({ meta, direction }: { meta: ResearchMeta; direction: "Next" | "Previous" }) {
  return (
    <Row
      href={`/research/${meta.slug}/`}
      title={meta.title}
      desc={meta.summary}
      meta={
        <>
          <StatusDot filled={meta.hasResults} />
          {direction} · {meta.type} · {meta.status} · {yearOf(meta.date)}
        </>
      }
      aside={<Evidence {...meta.evidence} />}
    />
  );
}

export default async function ResearchPage({ params }: Params) {
  const entry = getResearch((await params).slug);
  if (!entry) notFound();
  const { meta, Body } = entry;

  const toc = tocOf(Body);
  const project = meta.project ? getProject(meta.project) : undefined;
  const at = research.indexOf(entry);
  const newer = at > 0 ? research[at - 1].meta : undefined;
  const older = at < research.length - 1 ? research[at + 1].meta : undefined;

  const facts = [
    { key: "Type", value: meta.type },
    {
      key: "Status",
      value: (
        <>
          <StatusDot filled={meta.hasResults} />
          {meta.status}
        </>
      ),
    },
    { key: meta.date.length > 4 ? "Date" : "Year", value: formatDate(meta.date) },
    { key: "Results", value: meta.hasResults ? "Reported" : "None claimed" },
  ];

  const hasLinks = meta.links.length > 0 || Boolean(project);
  const body = enter(3);

  return (
    <>
      <article>
        <PageHeader
          margin={<BackLink href="/research/">Research</BackLink>}
          title={meta.title}
          aside={
            hasLinks ? (
              <ul className="mono space-y-1">
                {meta.links.map((link) => (
                  <li key={link.href}>
                    <A href={link.href} className="arrow-link ext">
                      {link.label}
                    </A>
                  </li>
                ))}
                {project ? (
                  <li>
                    <ArrowLink href={`/projects/${project.slug}/`}>Project page</ArrowLink>
                  </li>
                ) : null}
              </ul>
            ) : undefined
          }
        >
          <p>{meta.abstract}</p>
        </PageHeader>

        <div className="grid3 in pt-8" style={enter(2).style}>
          <Measure>
            <Facts items={facts} />
            <Tags items={meta.tags} className="mt-3" />
          </Measure>
        </div>

        <div className={cn("grid3 pt-12 lg:items-stretch", body.className)} style={body.style}>
          {toc.length > 1 ? (
            <Margin className="hidden lg:block">
              <Toc items={toc} />
            </Margin>
          ) : null}
          <Measure>
            {Body ? (
              <>
                {toc.length > 1 ? <TocDisclosure items={toc} /> : null}
                {/* The first heading sits at the top of the body, level with the contents list. */}
                <Prose long className="[&>h2:first-child]:mt-0">
                  <Body />
                </Prose>
              </>
            ) : (
              <p className="border-y border-rule py-3 text-ink-2">The write-up for this entry isn’t published yet.</p>
            )}
          </Measure>
        </div>
      </article>

      {newer || older ? (
        <Section label="Keep reading" sub={<ArrowLink href="/research/">All entries</ArrowLink>}>
          <Wide>
            <Rows>
              {older ? <NeighbourRow meta={older} direction="Next" /> : null}
              {newer ? <NeighbourRow meta={newer} direction="Previous" /> : null}
            </Rows>
          </Wide>
        </Section>
      ) : null}
    </>
  );
}
