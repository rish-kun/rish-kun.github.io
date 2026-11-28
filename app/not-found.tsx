import type { Metadata } from "next";
import { DayLine, HomeClocks } from "@/components/site";
import { ArrowLink, Button } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn’t here.",
  robots: { index: false, follow: true },
};

/** 404. The day line again, because the page is in neither home. */
export default function NotFound() {
  return (
    <>
      <section className="grid-12 pb-12 pt-12 sm:pt-18 md:pt-28" aria-labelledby="nf-title">
        <div className="md:col-span-8 md:col-start-4">
          <p className="mb-6 text-[14px] leading-5 text-ink-2">
            <b className="font-semibold text-ink">404</b> · Page not found
          </p>
          <h1 id="nf-title" className="t-display">
            This page is in neither of my homes.
          </h1>
          <p className="t-lede mt-6 max-w-[34em] sm:mt-8">
            The address may be mistyped, or the page may have moved. Everything on this site is two
            links away from the front page.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href="/" mark="→">
              Go home
            </Button>
            <ArrowLink href="/projects/">Projects</ArrowLink>
            <ArrowLink href="/research/">Research</ArrowLink>
            <ArrowLink href="/about/">About</ArrowLink>
          </div>
        </div>
        <HomeClocks className="mt-12 md:col-span-3 md:col-start-1 md:row-start-1 md:mt-0 md:self-end" />
      </section>
      <DayLine className="mb-18 md:mb-28" />
    </>
  );
}
