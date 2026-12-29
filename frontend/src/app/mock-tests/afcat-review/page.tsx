import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import AfcatQaReader from "@/components/afcat/AfcatQaReader";
import { loadAfcatQaPaper } from "@/lib/afcat/qa-draft";

export const dynamic = "force-dynamic";
export const metadata = { title: "AFCAT full mock draft review", robots: { index: false, follow: false } };

export default async function AfcatQaDraft() {
  const paper = await loadAfcatQaPaper();
  if (!paper) notFound();
  return (
    <main className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <Link className="font-semibold text-blue-700 hover:underline" href="/mock-tests">All Mocks</Link>
      <h1 className="text-3xl font-black">{paper.test.title}</h1>
      <p className="text-sm text-slate-600">Draft review. Attempts and scoring open after publication.</p>
      <AfcatQaReader questions={paper.questions} />
    </main>
  );
}
