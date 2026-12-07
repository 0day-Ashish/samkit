import type { Metadata } from "next";
import Landing from "@/components/landing/Landing";
import { LEGAL_NAME } from "@/components/landing/content";

export const metadata: Metadata = {
  title: `About us — ${LEGAL_NAME}`,
  description: "Founded in Halol by Samkit Jain and Yash Jain: our values, our story and what we stand for.",
};

export default function AboutPage() {
  return <Landing page="about" />;
}
