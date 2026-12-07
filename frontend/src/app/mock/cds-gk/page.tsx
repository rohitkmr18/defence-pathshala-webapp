import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicMockSummary, { PublicMockSample } from "@/components/mock/PublicMockSummary";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

const BANNER = "https://www.defencepathshala.in/mock/cds-gk-banner.jpg";
export const dynamic = "force-dynamic";

const TITLE = "CDS GK Full-Length Mock Test (Free, 2027 Pattern)";
const DESCRIPTION = "120 questions, 2 hours, 100 marks. Sit a full CDS General Knowledge mock with UPSC-pattern marking and instant analysis.";

export const metadata: Metadata = {
  title: TITLE,
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  description: DESCRIPTION,
  alternates: { canonical: "/mock/cds-gk" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/mock/cds-gk",
    images: [{ url: BANNER, width: 1200, height: 675, alt: "CDS GK Full-Length Mock Test by Defence Pathshala" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [BANNER] },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
    { "@type": "ListItem", position: 2, name: "CDS Mock Tests", item: `${SITE_URL}/mock-tests/cds` },
    { "@type": "ListItem", position: 3, name: "CDS GK Mock Test", item: `${SITE_URL}/mock/cds-gk` },
  ],
};

export default async function CdsGkMockCatalogue() {
  const tests = await loadPublicMockCatalogue("cds-gk");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(JSON_LD) }} />
      <PublicNavbar />
      <MockCatalogue paper="cds-gk" initialTests={tests} sample={<PublicMockSample paper="cds-gk" />} />
      <PublicMockSummary paper="cds-gk" />
    </>
  );
}
