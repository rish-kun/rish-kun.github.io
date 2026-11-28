import type { Metadata } from "next";
import { Anton, Bricolage_Grotesque, DM_Mono, Kalam } from "next/font/google";
import Scrapbook from "./Scrapbook";
import "./scrapbook.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--sb-display", display: "swap" });
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--sb-hand", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--sb-mono", display: "swap" });
const ticket = Anton({ subsets: ["latin"], weight: "400", variable: "--sb-ticket", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — scrapbook",
  description:
    "Things I built, kept as paper. I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
};

export default function Page() {
  return (
    <div className={`sb ${display.variable} ${hand.variable} ${mono.variable} ${ticket.variable}`}>
      <Scrapbook />
    </div>
  );
}
