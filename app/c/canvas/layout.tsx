import type { Metadata, Viewport } from "next";
import { Shantell_Sans, Geist, Geist_Mono } from "next/font/google";
import "./canvas.css";

const hand = Shantell_Sans({
  subsets: ["latin"],
  axes: ["BNCE", "INFM"],
  variable: "--cv-hand",
  display: "swap",
});
const ui = Geist({ subsets: ["latin"], variable: "--cv-ui", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--cv-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Rishit Verma — Canvas",
  description: "My work, laid out on a board you can pan and zoom.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`cv ${hand.variable} ${ui.variable} ${mono.variable}`}>{children}</div>;
}
