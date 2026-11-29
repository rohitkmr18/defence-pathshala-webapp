import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";

const TITLE = "CDS English Full-Length Mock Test | Defence Pathshala";
const DESCRIPTION = "120 questions, 2 hours, 100 marks. Sit a full CDS English mock in the 2026 UPSC pattern with original passages and instant analysis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/mock/cds-english" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/mock/cds-english" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function CdsEnglishMockCatalogue() {
  return (
    <>
      <PublicNavbar />
      <MockCatalogue paper="cds-english" />
    </>
  );
}
