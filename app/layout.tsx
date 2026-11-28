import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rishit Verma — concept prototypes",
  description:
    "I build backends, the infrastructure they run on, and AI agents with guardrails and evals.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
