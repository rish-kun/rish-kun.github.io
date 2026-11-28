import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Dela_Gothic_One, Rozha_One, Space_Mono } from "next/font/google";
import "./globals.css";
import "./poster/riso.css";

const disp = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--f-disp", display: "swap" });
const sans = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--f-sans", display: "swap" });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-mono", display: "swap" });
const deva = Rozha_One({ weight: "400", subsets: ["devanagari"], variable: "--f-deva", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  openGraph: {
    title: "Rishit Verma",
    description: "Backend, infrastructure, and AI agents with guardrails and evals.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4eddc" },
    { media: "(prefers-color-scheme: dark)", color: "#0c2327" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${sans.variable} ${mono.variable} ${deva.variable}`}>
      <body>{children}</body>
    </html>
  );
}
