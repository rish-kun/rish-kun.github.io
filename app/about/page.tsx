import type { Metadata } from "next";
import Moved from "@/components/Moved";

export const metadata: Metadata = { robots: { index: false } };

export default function Page() {
  return <Moved to="/#about" label="the about section" />;
}
