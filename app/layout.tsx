import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces } from "next/font/google";
import "./globals.css";

const hand = Caveat({ subsets: ["latin"], variable: "--hand", display: "swap" });
const serif = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--serif",
  display: "swap",
});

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
    { media: "(prefers-color-scheme: light)", color: "#cfc6b4" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1a21" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hand.variable} ${serif.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
