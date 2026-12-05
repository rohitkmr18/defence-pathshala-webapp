import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicMockSummary from "@/components/mock/PublicMockSummary";
import { SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

const TITLE = "CDS English Full-Length Mock Test (Free, 2027 Pattern)";
const DESCRIPTION = "120 questions, 2 hours, 100 marks. Sit a full CDS English mock in the 2026 UPSC pattern with original passages and instant analysis.";

export const metadata: Metadata = {
  title: TITLE,
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  description: DESCRIPTION,
  alternates: { canonical: "/mock/cds-english" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/mock/cds-english" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
    { "@type": "ListItem", position: 2, name: "CDS Mock Tests", item: `${SITE_URL}/mock-tests/cds` },
    { "@type": "ListItem", position: 3, name: "CDS English Mock Test", item: `${SITE_URL}/mock/cds-english` },
  ],
};

export default function CdsEnglishMockCatalogue() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(JSON_LD) }} />
      <PublicNavbar />
      <MockCatalogue paper="cds-english" />
      <PublicMockSummary paper="cds-english" />
    </>
  );
}
