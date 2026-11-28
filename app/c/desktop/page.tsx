import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Desktop from "./Desktop";
import "./desktop.css";

const sans = Geist({ subsets: ["latin"], variable: "--dk-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--dk-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — my desktop",
  description:
    "My computer, as a website. I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
};

export default function Page() {
  return (
    <div className={`dk ${sans.variable} ${mono.variable}`}>
      <Desktop />
    </div>
  );
}
