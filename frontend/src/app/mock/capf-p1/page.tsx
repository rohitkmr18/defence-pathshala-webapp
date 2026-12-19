import type { Metadata } from "next";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicMockSummary from "@/components/mock/PublicMockSummary";
import MockAnalysisDemo from "@/components/mock/MockAnalysisDemo";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";

export const dynamic = "force-dynamic";

// The root layout template appends "| Defence Pathshala", so the brand is not repeated here.
const TITLE = "CAPF AC Paper I Mock Test 2027";
const DESCRIPTION = "Attempt 125 CAPF AC Paper I questions in two hours. Review score, negative marks, subject-wise accuracy and explanations before your next practice session.";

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
      {tests?.some(({ code }) => code === "CAPF-P1-M02-V1") && (
        <p className="mx-auto max-w-6xl px-4 pt-3 text-sm text-slate-700 sm:px-6 lg:px-8">
          CAPF Paper I Mock 02 is available in English and Hindi. Switch question language at any point during the attempt.
        </p>
      )}
      <PublicMockSummary paper="capf-p1" />
    </>
  );
}
