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

const TITLE = "CDS English Full-Length Mock Test " + (walletEnabled() ? "(2027 Pattern)" : "(Free, 2027 Pattern)");
const DESCRIPTION = "120 questions, 2 hours, 100 marks. Take a full-length CDS English mock with original passages, UPSC-style negative marking and topic-wise analysis.";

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

export default async function CdsEnglishMockCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string | string[] }> }) {
  const {testId} = await searchParams;
  const tests=await loadPublicMockCatalogue("cds-english",typeof testId === "string" ? testId : undefined);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(JSON_LD) }} />
      <PublicNavbar />
      <MockCatalogue paper="cds-english" initialTests={tests} testId={typeof testId === "string" ? testId : undefined} sample={<MockAnalysisDemo paper="cds-english" />} />
      <PublicMockSummary paper="cds-english" />
    </>
  );
}
