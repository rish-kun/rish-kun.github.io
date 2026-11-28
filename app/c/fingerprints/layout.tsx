import type { Metadata } from "next";
import { Bricolage_Grotesque, Newsreader, JetBrains_Mono } from "next/font/google";
import "./fingerprints.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--fp-display",
  display: "swap",
});
const text = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--fp-text",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--fp-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — Fingerprints",
  description: "Every project I've built, printed from its own commit history.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`fp ${display.variable} ${text.variable} ${mono.variable}`}>{children}</div>;
}
