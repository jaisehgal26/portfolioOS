import type { Metadata } from "next";
import { JaiOS } from "@/components/os/JaiOS";

// Set here, not in the layout, or every other page would point search engines at the home page.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <JaiOS />;
}
