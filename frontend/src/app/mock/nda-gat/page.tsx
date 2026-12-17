import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicMockSummary from "@/components/mock/PublicMockSummary";
import { ndaGatAvailable } from "@/lib/mock/project-guard";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { pageMetadata, SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";
import { firstFullMockFree } from "@/lib/wallet/free-offer";

export const dynamic = "force-dynamic";

const PATH = "/mock/nda-gat";

export async function generateMetadata(): Promise<Metadata> {
  const free = firstFullMockFree();
  return {
    ...pageMetadata({
      title: free ? "NDA GAT Mock Test 2027: First Mock Free" : "NDA GAT Mock Test 2027",
      description: `Attempt a timed NDA GAT mock: 50 English and 100 GK questions in 150 minutes, with subject-wise accuracy and explanations.${free ? " New learners get their first full mock free." : ""}`,
      path: PATH,
    }),
    // Indexable only while the paper is live; a guarded-off paper returns 404 below.
    robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  };
}

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
    { "@type": "ListItem", position: 2, name: "NDA Mock Tests", item: `${SITE_URL}/mock-tests/nda` },
    { "@type": "ListItem", position: 3, name: "NDA GAT Mock Test", item: `${SITE_URL}${PATH}` },
  ],
};

export default async function NdaGatCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string }> }) {
  if (!ndaGatAvailable()) notFound();
  const {testId} = await searchParams;
  const tests=await loadPublicMockCatalogue("nda-gat",typeof testId === "string" ? testId : undefined);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(JSON_LD) }} />
      <PublicNavbar />
      <MockCatalogue paper="nda-gat" initialTests={tests} testId={typeof testId === "string" ? testId : undefined} />
      <PublicMockSummary paper="nda-gat" />
    </>
  );
}
