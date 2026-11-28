import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Doto, Geist_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-display",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const dots = Doto({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-dots",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rish-kun.github.io"),
  title: "Rishit Verma — Backend, Infrastructure & AI Agents",
  description:
    "Computer science student at BITS Pilani (2024–2028). I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
  openGraph: {
    title: "Rishit Verma",
    description: "Backend, infrastructure, and AI agents with guardrails and evals.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080b" },
    { media: "(prefers-color-scheme: light)", color: "#f1f3f6" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${dots.variable}`}>
      <body>{children}</body>
    </html>
  );
}
