import Link from "@/components/common/AppLink";
import { ndaGatAvailable, ndaMathsAvailable } from "@/lib/mock/project-guard";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { pageMetadata } from "@/lib/seo-metadata";
import { firstFullMockFree, freeMockSentence, fullMockOffer } from "@/lib/wallet/free-offer";
import { loadPublicMockCatalogue, type PublicMockCatalogueTest } from "@/lib/public-mock-inventory";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const free = firstFullMockFree();
  return {
    ...pageMetadata({
      title: free ? "NDA Mock Test 2027: Maths & GAT, First Mock Free" : "NDA Mock Tests 2027: Mathematics & GAT",
      description: free
        ? "Take your first NDA Mathematics or GAT full mock free. Timed UPSC-pattern papers with topic-wise accuracy, plus 20 free NDA sample questions with answers."
        : "Take timed NDA Mathematics and General Ability Test (GAT) mocks. See subject-wise accuracy and explanations, or start with a focused sectional test.",
      path: "/mock-tests/nda",
    }),
    robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
  };
}

export default async function NdaMockSearchPage() {
  const offer = fullMockOffer();
  const [mathsMocks, gatMocks] = await Promise.all([
    ndaMathsAvailable() ? loadPublicMockCatalogue("nda-maths") : Promise.resolve([] as PublicMockCatalogueTest[]),
    ndaGatAvailable() ? loadPublicMockCatalogue("nda-gat") : Promise.resolve([] as PublicMockCatalogueTest[]),
  ]);
  const published = { "nda-maths": mathsMocks ?? [], "nda-gat": gatMocks ?? [] } as const;
  const papers = [
    { id: "nda-maths", name: "NDA Mathematics", format: "120 questions · 150 minutes · 300 marks", available: ndaMathsAvailable(), detail: "Practise under a timer with English and Hindi question text. Review your accuracy by topic to decide which concepts need another pass." },
    { id: "nda-gat", name: "NDA General Ability Test (GAT)", format: "150 questions · 150 minutes · 600 marks", available: ndaGatAvailable(), detail: "Practise 50 English and 100 General Knowledge questions in one sitting. Review English by topic and GK by subject. The GK questions are available in English and Hindi." },
  ];

  return (
    <main className="min-h-screen bg-field text-ink">
      <header className="bg-ink px-4 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Link href="/mock-tests" className="text-sm font-semibold text-brass-soft underline underline-offset-4">All defence mock tests</Link>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">NDA Mock Tests 2027</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-200">Try Mathematics or GAT under exam conditions. After you submit, review which topics cost you marks and what to practise before your next paper.{freeMockSentence()}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="#nda-papers" className="inline-flex min-h-11 items-center rounded-xl bg-brass-soft px-4 font-bold text-ink">Choose your NDA paper</Link>
            {sectionalRuntime() && <Link href="/mock-tests?mode=sectional&exam=NDA" className="inline-flex min-h-11 items-center rounded-xl border border-white/40 px-4 font-bold">Explore NDA sectional tests</Link>}
            <Link href="/mock-tests/nda/sample-questions" className="inline-flex min-h-11 items-center px-2 font-bold text-brass-soft underline underline-offset-4">Try 20 free NDA sample questions</Link>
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
                <p className="mt-3 text-sm leading-6 text-slate-700">{detail}</p>
                {available && published[id as keyof typeof published].length > 0 && (
                  <ul className="mt-3 space-y-1 text-sm text-slate-700">
                    {published[id as keyof typeof published].map((t) => (
                      <li key={t.id}><span className="font-semibold">{t.title}</span> · {t.expected_questions} questions</li>
                    ))}
                  </ul>
                )}
                {available && <Link href={`/mock/${id}`} className="mb-4 mt-3 text-sm font-semibold text-blue-700 underline">About the {id === "nda-maths" ? "NDA Maths" : "NDA GAT"} mock test</Link>}
                {!available && <div className="mb-4" />}
                {available ? <Link href={`/mock-tests?exam=NDA&paper=${id}#available-mocks`} className="mt-auto inline-flex min-h-11 w-fit items-center rounded-xl bg-ink px-4 font-bold text-white">Explore {id === "nda-maths" ? "NDA Mathematics" : "NDA GAT"} mocks</Link> :
                  <p className="mt-auto text-sm text-slate-600">Full mock currently unavailable.</p>}
              </article>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">What happens after the mock?</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">Check your score, negative marks and topic accuracy. Review wrong or skipped answers with explanations. Use a sectional test to work on a weak area, then return to a full paper to practise pacing.</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">NDA mock test FAQs</h2>
          <dl className="mt-4 space-y-4 text-sm leading-6">
            <div><dt className="font-bold">Is there negative marking?</dt><dd>Yes. An incorrect answer costs one-third of the marks assigned to that question. Unanswered questions score zero.</dd></div>
            <div><dt className="font-bold">Is the NDA mock test free?</dt><dd>{offer === "first-free" ? "Your first full mock is free: the welcome coins you get when you sign up cover it. Later mocks show their coin price before you start." : offer === "all-free" ? "Yes, the NDA full mocks are free right now. Choose a paper and sign in to start." : "Choose a paper and sign in. Your next available mock shows the coin cost before you start."} You can also practise <Link href="/mock-tests/nda/sample-questions" className="text-blue-700 underline">20 free NDA sample questions with answers</Link> without signing in.</dd></div>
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
