import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";
import { LEGAL_NAME } from "@/components/landing/content";

export const metadata: Metadata = {
  title: `Technology — ${LEGAL_NAME}`,
  description: "Our Halol facility and the process that turns end-of-life tyres into rubber powder, crumb rubber and granules.",
};

// facility + technology chapter + process
export default function TechnologyPage() {
  return <Landing page="technology" />;
}
