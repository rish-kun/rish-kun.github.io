import { Geist, Geist_Mono } from "next/font/google";
import Trace from "@/components/trace/Trace";

const sans = Geist({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });

export const metadata = { title: "GET /rishit — Rishit Verma" };

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <Trace />
    </div>
  );
}
