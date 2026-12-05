import Link from "next/link";
import PublicNavbar from "@/components/public/PublicNavbar";
import { pageMetadata, SITE_URL } from "@/lib/seo-metadata";
import { serializeJsonLd } from "@/lib/seo-schema";
import { ENGLISH_SAMPLES, GK_SAMPLES, type SampleQuestion } from "@/lib/mock/sample-questions";

export const metadata = {
  ...pageMetadata({
    title: "CDS Sample Questions with Answers: GK and English (UPSC Previous Year)",
    description: "Practise 20 real CDS previous year questions with answers and explanations: 10 General Knowledge and 10 English. Then attempt a free full-length CDS mock test.",
    path: "/mock-tests/cds/sample-questions",
  }),
  robots: { index: process.env.VERCEL_ENV !== "preview", follow: true },
};

const LETTERS = ["A", "B", "C", "D"] as const;

/** "__word__" marks underlined text in the question bank. */
function Underlined({ text }: { text: string }) {
  return <>{text.split("__").map((part, i) => (i % 2 === 1 ? <u key={i} className="underline decoration-2 underline-offset-4">{part}</u> : <span key={i}>{part}</span>))}</>;
}

function Question({ q, n }: { q: SampleQuestion; n: number }) {
  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-bold text-slate-500">{q.subject} · UPSC {q.paper} {q.year}, Q.{q.qNum}</p>
      <h3 className="mt-2 whitespace-pre-line text-base font-bold leading-7 sm:text-lg"><span className="mr-2 text-blue-700">Q{n}.</span><Underlined text={q.question} /></h3>
      <ol className="mt-3 space-y-1.5 text-sm sm:text-base">
        {q.options.map((o, i) => (
          <li key={i} className="flex gap-2"><span className="font-bold text-slate-500">({LETTERS[i]})</span><span>{o}</span></li>
        ))}
      </ol>
      <details className="mt-4 rounded-xl bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-bold text-blue-700">Show answer and explanation</summary>
        <p className="mt-2 text-sm font-bold text-emerald-700">Answer: ({LETTERS[q.answer]}) {q.options[q.answer]}</p>
        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">{q.explanation}</p>
      </details>
    </li>
  );
}

function quizSchema(name: string, about: string, qs: SampleQuestion[]) {
  return {
    "@type": "Quiz",
    name,
    about: { "@type": "Thing", name: about },
    educationalLevel: "Competitive exam preparation",
    hasPart: qs.map((q) => ({
      "@type": "Question",
      eduQuestionType: "Multiple choice",
      text: q.question.replace(/__/g, ""),
      suggestedAnswer: q.options.map((o, i) => ({ "@type": "Answer", text: o, position: i + 1 })),
      acceptedAnswer: { "@type": "Answer", text: q.options[q.answer], position: q.answer + 1 },
      answerExplanation: { "@type": "Comment", text: q.explanation },
    })),
  };
}

export default function CdsSampleQuestionsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Mock Tests", item: `${SITE_URL}/mock-tests` },
          { "@type": "ListItem", position: 2, name: "CDS Mock Tests", item: `${SITE_URL}/mock-tests/cds` },
          { "@type": "ListItem", position: 3, name: "CDS Sample Questions", item: `${SITE_URL}/mock-tests/cds/sample-questions` },
        ],
      },
      quizSchema("CDS General Knowledge sample questions", "CDS General Knowledge", GK_SAMPLES),
      quizSchema("CDS English sample questions", "CDS English", ENGLISH_SAMPLES),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <PublicNavbar />
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <section className="bg-slate-950 px-4 py-12 text-white sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <Link href="/mock-tests/cds" className="text-sm font-semibold text-blue-300 hover:underline">CDS mock tests</Link>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">CDS Sample Questions with Answers</h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-200">Twenty real UPSC CDS previous year questions, ten General Knowledge and ten English, each with the answer and a short explanation. Try each question first, then tap to check.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#gk" className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">CDS GK questions</a>
              <a href="#english" className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 font-bold hover:bg-white/20">CDS English questions</a>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6">
          <section id="gk" className="scroll-mt-24">
            <h2 className="text-2xl font-black">CDS General Knowledge sample questions</h2>
            <p className="mt-2 text-sm text-slate-600">From CDS (I) and (II) 2025, across science, history, geography, polity and economy.</p>
            <ol className="mt-5 space-y-4">{GK_SAMPLES.map((q, i) => <Question key={q.id} q={q} n={i + 1} />)}</ol>
          </section>
          <section id="english" className="scroll-mt-24">
            <h2 className="text-2xl font-black">CDS English sample questions</h2>
            <p className="mt-2 text-sm text-slate-600">From CDS (I) 2020 and 2022: vocabulary, idioms, grammar, sentence completion and error spotting.</p>
            <ol className="mt-5 space-y-4">{ENGLISH_SAMPLES.map((q, i) => <Question key={q.id} q={q} n={i + 1} />)}</ol>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-black">Ready for a full-length CDS mock test?</h2>
            <p className="mt-3 leading-7 text-slate-700">Attempt a free 120-question, 2-hour mock with UPSC-style negative marking, then review your score, topic-wise accuracy and explanations.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/mock/cds-gk" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">Attempt CDS GK mock</Link>
              <Link href="/mock/cds-english" className="inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-4 py-2 font-bold text-white">Attempt CDS English mock</Link>
              <Link href="/pyqs/cds" className="inline-flex min-h-11 items-center px-2 py-2 font-bold text-blue-700 underline">More CDS previous year questions</Link>
            </div>
          </section>
          <p className="text-sm text-slate-600">The questions above are UPSC previous year questions reproduced for practice. Answers follow the official UPSC key where one has been published. Defence Pathshala is an independent preparation initiative and is not affiliated with UPSC.</p>
        </div>
      </main>
    </>
  );
}
