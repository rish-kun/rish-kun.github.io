import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { Body, Contents, EntryMeta, Pager, Sources, contentsOf } from "@/components/research";
import { getResearch, research, researchDate, researchNo } from "@/content/research";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
/*
 * A static export needs at least one path per dynamic route. With no entries
 * yet, one placeholder path is generated and it renders the 404 page.
 */
export const generateStaticParams = () =>
  research.length ? research.map((e) => ({ slug: e.slug })) : [{ slug: "none" }];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getResearch((await params).slug);
  if (!entry) return {};
  const url = `/research/${entry.slug}/`;
  return {
    title: entry.title,
    description: entry.abstract,
    keywords: entry.tags,
    alternates: { canonical: url },
    openGraph: { type: "article", title: entry.title, description: entry.abstract, url, tags: entry.tags },
  };
}

export default async function ResearchEntryPage({ params }: Props) {
  const entry = getResearch((await params).slug);
  if (!entry) notFound();

  const at = research.findIndex((e) => e.slug === entry.slug);
  const contents = contentsOf(entry.body);

  return (
    <article>
      <PageHeader
        eyebrow={
          <>
            <b className="font-semibold text-ink">Research</b> · {researchNo(entry.number)} ·{" "}
            <span className="num">{researchDate(entry.date)}</span>
          </>
        }
        title={entry.title}
        lede={entry.abstract}
      />

      <div className="grid-12 border-t border-rule pb-12 pt-8 md:pb-18 md:pt-12">
        <div className="mb-10 md:col-span-3 md:mb-0 md:pr-10">
          <div className="md:sticky md:top-6">
            <EntryMeta entry={entry} />
            <Contents items={contents} className="mt-6 md:mt-8" />
          </div>
        </div>
        <div className="min-w-0 md:col-span-9">
          {entry.body.length ? (
            <Body blocks={entry.body} />
          ) : (
            <p className="max-w-prose text-ink-2">The full write-up is being prepared.</p>
          )}
          <Sources sources={entry.sources} className="mt-12 md:mt-18" />
        </div>
      </div>

      <Pager prev={research[at - 1]} next={research[at + 1]} />
    </article>
  );
}
