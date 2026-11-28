import type { Metadata, Viewport } from "next";
import { DotGothic16, Jersey_20 } from "next/font/google";
import "./globals.css";

// DotGothic16 is a 16-dot bitmap face with kana and kanji: the signs in Tokyo are set in it.
const dot = DotGothic16({ weight: "400", subsets: ["latin"], variable: "--f-dot", display: "swap" });
const pix = Jersey_20({ weight: "400", subsets: ["latin"], variable: "--f-pix", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://rish-kun.github.io"),
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  openGraph: {
    title: "Rishit Verma",
    description: "Backend, infrastructure, and AI agents with guardrails and evals.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0a1f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dot.variable} ${pix.variable}`}>
      <body>{children}</body>
    </html>
  );
}
