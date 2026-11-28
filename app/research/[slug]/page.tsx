import type { Metadata } from "next";
import { formatResearchDate, getResearch, research, typeLabel } from "@/content/research";
import { getResearchBody } from "@/content/research/bodies";
import { site } from "@/content/site";
import { Dateline, PageHeader, TextLink } from "@/components/ui";
import { ArticleBody, ArticleFacts, ArticlePending, MoreResearch } from "@/components/research";

type Params = { params: Promise<{ slug: string }> };

/**
 * A static export needs at least one path per dynamic route. With no entries
 * published, this one placeholder path keeps the build green; it renders a
 * short "nothing here yet" page that search engines are told to skip.
 */
const EMPTY_SLUG = "none";

export const dynamicParams = false;
export function generateStaticParams() {
  return research.length > 0 ? research.map((r) => ({ slug: r.slug })) : [{ slug: EMPTY_SLUG }];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (research.length === 0 && slug === EMPTY_SLUG) {
    return { title: "Research", robots: { index: false, follow: true } };
  }
  const r = getResearch(slug);
  const url = `/research/${r.slug}/`;
  return {
    title: r.title,
    description: r.abstract,
    keywords: r.tags,
    authors: [{ name: site.name, url: site.url }],
    alternates: { canonical: url },
    openGraph: {
      title: r.title,
      description: r.abstract,
      url,
      type: "article",
      siteName: site.name,
      authors: [site.name],
      tags: r.tags,
    },
  };
}

export default async function ResearchEntryPage({ params }: Params) {
  const { slug } = await params;
  if (research.length === 0 && slug === EMPTY_SLUG) {
    return (
      <>
        <Dateline crumbs={[{ label: "Home", href: "/" }, { label: "Research", href: "/research/" }]} />
        <PageHeader
          kicker="Research"
          title="Nothing published yet."
          standfirst={
            <p>
              Studies and notes will be filed in the <TextLink href="/research/">research index</TextLink>.
            </p>
          }
        />
      </>
    );
  }
  const r = getResearch(slug);
  const body = getResearchBody(r.slug);
  const position = research.findIndex((x) => x.slug === r.slug) + 1;
  return (
    <article>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Research", href: "/research/" }, { label: typeLabel[r.type] }]}
        right={
          research.length > 1 ? `Entry ${position} of ${research.length}` : formatResearchDate(r.date)
        }
      />
      <PageHeader kicker={r.kicker ?? typeLabel[r.type]} title={r.title} standfirst={<p>{r.abstract}</p>} />
      <ArticleFacts entry={r} />
      {body ? <ArticleBody body={body} /> : <ArticlePending />}
      <MoreResearch slug={r.slug} />
    </article>
  );
}
