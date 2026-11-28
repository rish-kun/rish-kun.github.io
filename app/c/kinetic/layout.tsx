import type { Metadata } from "next";
import { Roboto_Flex, JetBrains_Mono } from "next/font/google";
import "./kinetic.css";

const flex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "GRAD", "opsz", "slnt"],
  variable: "--kn-flex",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--kn-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — Kinetic",
  description: "One sentence about what I do, set in my commit history.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`kn ${flex.variable} ${mono.variable}`}>{children}</div>;
}
