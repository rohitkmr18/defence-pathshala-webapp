import { notFound } from "next/navigation";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import { ndaGatAvailable } from "@/lib/mock/project-guard";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";

export const dynamic = "force-dynamic";
export const metadata = { title: "NDA GAT full mocks", robots: { index: false, follow: false } };

export default async function NdaGatCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string }> }) {
  if (!ndaGatAvailable()) notFound();
  const {testId} = await searchParams;
  const tests=await loadPublicMockCatalogue("nda-gat",typeof testId === "string" ? testId : undefined);
  return <><PublicNavbar /><MockCatalogue paper="nda-gat" initialTests={tests} testId={typeof testId === "string" ? testId : undefined} /></>;
}
