import { IBM_Plex_Mono, Schibsted_Grotesk } from "next/font/google";
import TryIt from "@/components/try/TryIt";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-mono", display: "swap" });

export const metadata = { title: "Try it — Rishit Verma" };

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <TryIt />
    </div>
  );
}
