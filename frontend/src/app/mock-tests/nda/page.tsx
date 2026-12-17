import Link from "next/link";
import { ndaGatAvailable, ndaMathsAvailable } from "@/lib/mock/project-guard";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { pageMetadata } from "@/lib/seo-metadata";

export const dynamic = "force-dynamic";
export const metadata = {
  ...pageMetadata({
    title: "NDA Mock Test 2027: Maths & GAT Online",
    description: "Take timed NDA Mathematics and General Ability Test (GAT) mocks. See subject-wise accuracy and explanations, or start with a focused sectional test.",
    path: "/mock-tests/nda",
  }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

export default function NdaMockSearchPage() {
  const papers = [
    { id: "nda-maths", name: "NDA Mathematics", format: "120 questions · 150 minutes · 300 marks", available: ndaMathsAvailable(), detail: "Practise under a timer with English and Hindi question text. Review your accuracy by topic to decide which concepts need another pass." },
    { id: "nda-gat", name: "NDA General Ability Test (GAT)", format: "150 questions · 150 minutes · 600 marks", available: ndaGatAvailable(), detail: "Practise 50 English and 100 General Knowledge questions in one sitting. Review English by topic and GK by subject. The GK questions are available in English and Hindi." },
  ];

  return (
    <main className="min-h-screen bg-field text-ink">
      <header className="bg-ink px-4 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Link href="/mock-tests" className="text-sm font-semibold text-brass-soft underline underline-offset-4">All defence mock tests</Link>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">NDA Mock Test 2027: Mathematics & GAT</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-200">Try Mathematics or GAT under exam conditions. After you submit, review which topics cost you marks and what to practise before your next paper.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="#nda-papers" className="inline-flex min-h-11 items-center rounded-xl bg-brass-soft px-4 font-bold text-ink">Choose your NDA paper</Link>
            {sectionalRuntime() && <Link href="/mock-tests?mode=sectional&exam=NDA" className="inline-flex min-h-11 items-center rounded-xl border border-white/40 px-4 font-bold">Explore NDA sectional tests</Link>}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <section id="nda-papers" aria-labelledby="nda-papers-heading" className="scroll-mt-20">
          <h2 id="nda-papers-heading" className="text-2xl font-black">Mathematics and GAT mock papers</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {papers.map(({ id, name, format, available, detail }) => (
              <article key={id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-xl font-bold">{name}</h3>
                <p className="mt-2 font-semibold text-slate-700">{format}</p>
                <p className="mb-4 mt-3 text-sm leading-6 text-slate-700">{detail}</p>
                {available ? <Link href={`/mock-tests?exam=NDA&paper=${id}#available-mocks`} className="mt-auto inline-flex min-h-11 w-fit items-center rounded-xl bg-ink px-4 font-bold text-white">Explore {id === "nda-maths" ? "NDA Mathematics" : "NDA GAT"} mocks</Link> :
                  <p className="mt-auto text-sm text-slate-600">Full mock currently unavailable.</p>}
              </article>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">What to revise after your NDA mock</h2>
          <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
            <li><strong>Mathematics:</strong> Separate questions you couldn’t solve from questions you could solve but took too long on. Revise the first group; do a short timed set for the second.</li>
            <li><strong>GAT:</strong> Review English and General Knowledge separately. A strong English score can mask weak GK accuracy, or vice versa.</li>
            <li><strong>Next attempt:</strong> Use the explanations and negative-mark breakdown to pick one topic for a sectional test before you sit another full paper.</li>
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">NDA mock test FAQs</h2>
          <dl className="mt-4 space-y-4 text-sm leading-6">
            <div><dt className="font-bold">Is there negative marking?</dt><dd>Yes. An incorrect answer costs one-third of the marks assigned to that question. Unanswered questions score zero.</dd></div>
            <div><dt className="font-bold">How do I unlock a mock?</dt><dd>Choose a paper and sign in. Your next available mock shows the coin cost, if any, before you start.</dd></div>
            <div><dt className="font-bold">Are these official UPSC papers?</dt><dd>No. DP mocks are independent practice. Use the NDA PYQ archive to practise actual past questions.</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/pyqs/nda" className="text-blue-700 underline">NDA previous year questions</Link>
            <Link href="/exams/nda" className="text-blue-700 underline">NDA exam pattern and eligibility</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
