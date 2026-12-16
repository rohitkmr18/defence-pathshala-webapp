import { notFound } from "next/navigation";
import MockCatalogue from "@/components/mock/MockCatalogue";
import PublicNavbar from "@/components/public/PublicNavbar";
import { cdsMathsAvailable } from "@/lib/mock/project-guard";
import { loadPublicMockCatalogue } from "@/lib/public-mock-inventory";

export const dynamic = "force-dynamic";
export const metadata = { title: "CDS Mathematics full mock", robots: { index: false, follow: false } };

export default async function CdsMathsCatalogue({ searchParams }: { searchParams: Promise<{ testId?: string | string[] }> }) {
  if (!cdsMathsAvailable()) notFound();
  const { testId } = await searchParams;
  const selected = typeof testId === "string" ? testId : undefined;
  const tests = await loadPublicMockCatalogue("cds-maths", selected);
  return <><PublicNavbar /><MockCatalogue paper="cds-maths" initialTests={tests} testId={selected} /></>;
}
