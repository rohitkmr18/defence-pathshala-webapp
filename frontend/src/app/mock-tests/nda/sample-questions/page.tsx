import Link from "@/components/common/AppLink";
import { pageMetadata, SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";
import { NDA_GAT_SAMPLES, NDA_MATHS_SAMPLES } from "@/lib/mock/nda-sample-questions";
import { sampleQuizSchema } from "@/lib/mock/public-sample-question";
import SampleQuestionList from "@/components/public/SampleQuestionList";
import { freeMockSentence } from "@/lib/wallet/free-offer";

// Rendered per request so the free-mock sentence always matches the live wallet settings.
export const dynamic = "force-dynamic";

const PATH = "/mock-tests/nda/sample-questions";

export const metadata = {
  ...pageMetadata({
    title: "NDA Sample Questions with Answers: Maths and GAT (Free)",
    description: "Practise 20 real UPSC NDA previous year questions free, with answers and step-by-step solutions: 10 Mathematics and 10 GAT (English and GK).",
    path: PATH,
  }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

export default function NdaSampleQuestionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
          { "@type": "ListItem", position: 2, name: "NDA Mock Tests", item: `${SITE_URL}/mock-tests/nda` },
          { "@type": "ListItem", position: 3, name: "NDA Sample Questions", item: `${SITE_URL}${PATH}` },
        ],
      },
      sampleQuizSchema("NDA Mathematics sample questions", "NDA Mathematics", NDA_MATHS_SAMPLES),
      sampleQuizSchema("NDA GAT sample questions", "NDA General Ability Test", NDA_GAT_SAMPLES),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="bg-slate-950 px-4 py-12 text-white sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <Link href="/mock-tests/nda" className="text-sm font-semibold text-blue-300 hover:underline">NDA mock tests</Link>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">NDA Sample Questions with Answers</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-200">Twenty real UPSC NDA previous year questions, free: ten from the Mathematics paper and ten from the General Ability Test. Try each one first, then tap to see the answer and a step-by-step solution.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#maths" className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">NDA Maths questions</a>
              <a href="#gat" className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">NDA GAT questions</a>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6">
          <section id="maths" className="scroll-mt-24">
            <h2 className="text-2xl font-black">NDA Mathematics sample questions</h2>
            <p className="mt-2 text-sm text-slate-600">From NDA (I) and (II) 2025 and 2026: algebra, trigonometry, coordinate geometry, matrices, calculus, vectors, probability and statistics.</p>
            <SampleQuestionList questions={NDA_MATHS_SAMPLES} />
          </section>
          <section id="gat" className="scroll-mt-24">
            <h2 className="text-2xl font-black">NDA GAT sample questions</h2>
            <p className="mt-2 text-sm text-slate-600">Five English questions (grammar, vocabulary, idioms) and five General Knowledge questions (physics, chemistry, geography, history, polity).</p>
            <SampleQuestionList questions={NDA_GAT_SAMPLES} />
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-black">Ready for a full-length NDA mock test?</h2>
            <p className="mt-3 leading-7 text-slate-700">Take a timed NDA Mathematics paper (120 questions, 150 minutes) or a GAT paper (150 questions, 150 minutes) with UPSC-style negative marking.{freeMockSentence()}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/mock/nda-maths" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">NDA Maths mock tests</Link>
              <Link href="/mock/nda-gat" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">NDA GAT mock tests</Link>
              <Link href="/pyqs/nda" className="inline-flex min-h-11 items-center px-2 py-2 font-bold text-blue-700 underline">All NDA previous year questions</Link>
            </div>
          </section>
          <p className="text-sm text-slate-600">The questions above are UPSC NDA previous year questions reproduced for practice. UPSC has not published official answer keys for these papers, so the answers and solutions are prepared and checked by Defence Pathshala. Defence Pathshala is an independent preparation initiative and is not affiliated with UPSC.</p>
        </div>
      </main>
    </>
  );
}
