import type { Metadata } from "next";
import { Anybody, Geist, Geist_Mono } from "next/font/google";
import Story from "./Story";
import "./story.css";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--st-display", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--st-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--st-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — the story so far",
  description:
    "I grew up in Tokyo, ended up running fest backends at BITS Pilani, and now build AI agents with guardrails and evals.",
};

export default function Page() {
  return (
    <div className={`st ${display.variable} ${sans.variable} ${mono.variable}`}>
      <Story />
    </div>
  );
}
