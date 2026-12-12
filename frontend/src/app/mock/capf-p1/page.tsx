import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicMockSummary from "@/components/mock/PublicMockSummary";
import MockAnalysisDemo from "@/components/mock/MockAnalysisDemo";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { walletEnabled } from "@/lib/wallet/config";
import { SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

// The root layout template appends "| Defence Pathshala", so the brand is not repeated here.
const TITLE = "CAPF AC Paper I Full-Length Mock Test" + (walletEnabled() ? "" : " (Free)");
const DESCRIPTION = "125 questions, 2 hours, 250 marks. Sit a full CAPF (AC) Paper I mock on the UPSC pattern with negative marking, explanations with sources and instant analysis.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  alternates: { canonical: "/mock/capf-p1" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/mock/capf-p1" },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
    { "@type": "ListItem", position: 2, name: "CAPF Paper I Mock Test", item: `${SITE_URL}/mock/capf-p1` },
  ],
};

export default async function CapfPaperOneMockCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string | string[] }> }) {
  const {testId} = await searchParams;
  const tests=await loadPublicMockCatalogue("capf-p1",typeof testId === "string" ? testId : undefined);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(JSON_LD) }} />
      <PublicNavbar />
      <MockCatalogue paper="capf-p1" initialTests={tests} testId={typeof testId === "string" ? testId : undefined} sample={<MockAnalysisDemo paper="capf-p1" />} />
      <PublicMockSummary paper="capf-p1" />
    </>
  );
}
