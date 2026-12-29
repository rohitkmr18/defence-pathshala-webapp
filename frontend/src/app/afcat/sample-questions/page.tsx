import Link from "@/components/common/AppLink";
import { pageMetadata, SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";
import { AFCAT_SAMPLE_COUNT, AFCAT_SAMPLE_SECTIONS } from "@/lib/mock/afcat-sample-questions";
import { sampleQuizSchema } from "@/lib/mock/public-sample-question";
import SampleQuestionList from "@/components/public/SampleQuestionList";
import { freeMockSentence } from "@/lib/wallet/free-offer";
import PublicNavbar from "@/components/public/PublicNavbar";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";

// Rendered per request so the free-mock sentence always matches the live wallet settings.
export const dynamic = "force-dynamic";

const PATH = "/afcat/sample-questions";

export const metadata = {
  ...pageMetadata({
    title: "AFCAT Sample Questions with Answers (Free Practice Set)",
    description: `Practise ${AFCAT_SAMPLE_COUNT} AFCAT-pattern questions free, with answers and explanations: General Awareness, English, Numerical Ability and Reasoning.`,
    path: PATH,
  }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

export default function AfcatSampleQuestionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "AFCAT Mock Test", item: `${SITE_URL}/afcat` },
          { "@type": "ListItem", position: 2, name: "AFCAT Sample Questions", item: `${SITE_URL}${PATH}` },
        ],
      },
      ...AFCAT_SAMPLE_SECTIONS.map((s) => sampleQuizSchema(`AFCAT ${s.name} sample questions`, `AFCAT ${s.name}`, s.questions)),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PublicNavbar />
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="bg-[#081b35] px-4 py-12 text-white sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <Link href="/afcat" className="text-sm font-semibold text-blue-300 hover:underline">AFCAT mock tests</Link>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">AFCAT Sample Questions with Answers</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-200">{AFCAT_SAMPLE_COUNT} free AFCAT-pattern questions, five from each section of the written paper, each with the answer and a short explanation. Try each one first, then tap to check.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {AFCAT_SAMPLE_SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">{s.name}</a>
              ))}
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6">
          {AFCAT_SAMPLE_SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-2xl font-black">AFCAT {s.name} sample questions</h2>
              <p className="mt-2 text-sm text-slate-600">{s.intro}</p>
              <SampleQuestionList questions={s.questions} />
            </section>
          ))}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-black">Ready for a full-length AFCAT mock test?</h2>
            <p className="mt-3 leading-7 text-slate-700">Take a timed AFCAT full mock: 100 questions, 120 minutes and 300 marks with +3 and −1 marking. Then see your accuracy in each section and what to revise next.{freeMockSentence()}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/afcat" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">See AFCAT full mocks</Link>
              <Link href="/exams/afcat" className="inline-flex min-h-11 items-center px-2 py-2 font-bold text-blue-700 underline">AFCAT syllabus and exam pattern</Link>
            </div>
          </section>
          <p className="text-sm text-slate-600">These are original Defence Pathshala questions written in the AFCAT pattern, from a practice paper that is no longer sold. They are not official AFCAT papers. Defence Pathshala is not affiliated with the Indian Air Force or the official AFCAT examination.</p>
        </div>
        <PublicExploreLinks className="border-t border-slate-200" heading="More defence exam practice" />
      </main>
    </>
  );
}
