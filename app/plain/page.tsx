import type { Metadata } from "next";
import Plain from "@/components/atlas/Plain";

export const metadata: Metadata = {
  title: "Rishit Verma — plain version",
  description: "Everything on the plan, as one readable page.",
};

export default function PlainPage() {
  return <Plain />;
}
