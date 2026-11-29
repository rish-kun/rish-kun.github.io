import type { Metadata } from "next";
import { Nearest } from "@/components/not-found/Nearest";
import { PageIcon } from "@/components/kit/PageIcon";
import { Page } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn’t exist.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Page>
      <header className="page-head">
        <div className="page-kicker">
          <PageIcon icon="compass" size="lg" />
          <p className="eyebrow">
            <span className="num">404</span>
            <i aria-hidden="true" />
            Page not found
          </p>
        </div>
        <h1 className="h1 h1-doc">This page doesn’t exist.</h1>
        <Nearest />
      </header>
    </Page>
  );
}
