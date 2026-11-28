import type { Metadata } from "next";
import { NotFound } from "@/components/not-found/NotFound";
import "@/components/projects/projects.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn’t exist. Search the site, or start from Home, Projects or Research.",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return <NotFound />;
}
