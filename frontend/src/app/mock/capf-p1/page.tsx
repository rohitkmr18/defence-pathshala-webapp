import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";

const TITLE = "CAPF (AC) Paper I Full-Length Mock Test | Defence Pathshala";
const DESCRIPTION = "125 questions, 2 hours, 250 marks. Sit a full CAPF Paper I mock in the 2026 UPSC pattern with detailed explanations, sources and instant analysis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/mock/capf-p1" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/mock/capf-p1" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function CapfPaperOneMockCatalogue() {
  return (
    <>
      <PublicNavbar />
      <MockCatalogue paper="capf-p1" />
    </>
  );
}
