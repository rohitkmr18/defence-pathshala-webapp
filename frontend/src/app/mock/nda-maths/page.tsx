import { notFound } from "next/navigation";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import { ndaMathsAvailable } from "@/lib/mock/project-guard";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";

export const dynamic = "force-dynamic";
export const metadata = { title: "NDA Mathematics full mocks", robots: { index: false, follow: false } };

export default async function NdaMathsCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string }> }) {
  if (!ndaMathsAvailable()) notFound();
  const [tests, {testId}] = await Promise.all([loadPublicMockCatalogue("nda-maths"), searchParams]);
  return <><PublicNavbar /><MockCatalogue paper="nda-maths" initialTests={tests} testId={typeof testId === "string" ? testId : undefined} /></>;
}
