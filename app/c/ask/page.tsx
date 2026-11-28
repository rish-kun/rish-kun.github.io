import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import Ask from "@/components/ask/Ask";

const sans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

export const metadata = { title: "Ask me — Rishit Verma" };

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <Ask />
    </div>
  );
}
