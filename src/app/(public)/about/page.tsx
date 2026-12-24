import type { Metadata } from "next";
import { AboutPageContent } from "@/features/about/about-page-content";

export const metadata: Metadata = {
  title: "About CareSync",
  description: "Learn about CareSync's mission, doctor review process, and clinical care boundaries.",
};

export default function AboutPage() {
  return <AboutPageContent />;
}
