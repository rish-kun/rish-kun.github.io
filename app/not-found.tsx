import type { Metadata } from "next";
import { Nearest } from "@/components/not-found/Nearest";
import { Page } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn’t exist.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Page>
      <header className="page-head">
        <p className="eyebrow">
          <span className="num">404</span>
          <i aria-hidden="true" />
          Page not found
        </p>
        <h1 className="h1 h1-doc">This page doesn’t exist.</h1>
        <Nearest />
      </header>
    </Page>
  );
}
