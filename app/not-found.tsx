import type { Metadata } from "next";
import { Dateline, MoreLink, PageHeader, Section } from "@/components/ui";
import { SiteIndex } from "@/components/projects/SiteIndex";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That address is not on this site. Here is everything that is.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Dateline crumbs={[{ label: "Home", href: "/" }, { label: "Not found" }]} right="404" />
      <PageHeader
        kicker="404"
        title={
          <>
            This page isn’t <em>in the index</em>.
          </>
        }
        standfirst={<p>The address may have changed, or it never existed. Everything that is on the site is listed below.</p>}
      >
        <MoreLink href="/" className="mt-5">
          Back to the front page
        </MoreLink>
      </PageHeader>
      <Section id="index" title="Index" note="Every page on this site.">
        <SiteIndex />
      </Section>
    </>
  );
}
