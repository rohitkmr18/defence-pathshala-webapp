import Link from "next/link";
import { ENGLISH_SAMPLES, GK_SAMPLES } from "@/lib/mock/sample-questions";
import { MOCK_PAPER_COPY, mockCatalogueHref, type MockPaperId } from "@/lib/mock/papers";

import { walletEnabled } from "@/lib/wallet/config";

type SummaryPaper = Extract<MockPaperId, "cds-gk" | "cds-english" | "capf-p1">;

const FAQS: Record<SummaryPaper, [string, string][]> = {
  "capf-p1": [
    ["Is this CAPF Paper I mock test free?", "Yes. The CAPF (AC) Paper I full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the CAPF AC Paper I pattern?", "Paper I (General Ability and Intelligence) has 125 multiple-choice questions, 250 marks and a duration of 2 hours. This mock follows that format."],
    ["Is there negative marking?", "Yes. Each correct answer earns 2 marks and each wrong answer costs one-third of that, so 0.66 marks. Unanswered questions score zero."],
    ["Are these the actual UPSC questions?", "No. The mock is built around UPSC CAPF Paper I patterns and previous-year themes, with original Defence Pathshala questions. It is not an official UPSC paper."],
    ["What do I get after the test?", "Your score, subject-wise accuracy, difficulty-wise performance, and an explanation with sources for every question."],
  ],
  "cds-gk": [
    ["Is this CDS GK mock test free?", "Yes. The CDS GK full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the CDS GK paper pattern?", "The CDS General Knowledge paper has 120 questions, 100 marks and a duration of 2 hours. This mock follows that format."],
    ["Is there negative marking?", "Yes. A wrong answer costs one-third of the marks for that question. Unanswered questions score zero."],
    ["Are these the actual UPSC questions?", "No. The questions are original Defence Pathshala questions written in the latest UPSC pattern. They are not official UPSC papers and are not repeated previous-year questions."],
    ["What do I get after the test?", "Your score, subject-wise accuracy, difficulty-wise performance and an explanation for every question."],
  ],
  "cds-english": [
    ["Is this CDS English mock test free?", "Yes. The CDS English full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the CDS English paper pattern?", "The CDS English paper has 120 questions, 100 marks and a duration of 2 hours, covering vocabulary, grammar, reading comprehension and sentence ordering."],
    ["Is there negative marking?", "Yes. A wrong answer costs one-third of the marks for that question. Unanswered questions score zero."],
    ["Are these the actual UPSC questions?", "No. The passages and questions are original Defence Pathshala content in the recent UPSC pattern. They are not official UPSC papers."],
    ["What do I get after the test?", "Your score, accuracy by section and an explanation for every question."],
  ],
};

/** A public worked example, never taken from a scored mock. */
export function PublicMockSample({ paper }: { paper: SummaryPaper }) {
  const capfExample = {
    question: "Which part of the Indian Constitution contains the Directive Principles of State Policy?",
    options: ["Part II", "Part III", "Part IV", "Part IVA"],
    answer: 2,
    explanation: "Part IV (Articles 36–51) sets out the Directive Principles. Part III contains Fundamental Rights and Part IVA contains Fundamental Duties.",
  } as const;
  const example = paper === "cds-gk" ? GK_SAMPLES[0]! : paper === "cds-english" ? ENGLISH_SAMPLES[0]! : capfExample;
  const source = "paper" in example ? `UPSC ${example.paper} ${example.year}, Q.${example.qNum}` : "Defence Pathshala practice example";
  return (
    <section aria-labelledby="public-mock-sample" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 id="public-mock-sample" className="text-xl font-black">Try a sample question before signing in</h2>
      <p className="mt-1 text-xs font-semibold text-slate-600">{source} · Not part of this mock</p>
      <p className="mt-3 whitespace-pre-line text-sm font-semibold leading-6">{example.question.split("__").map((part, i) => i % 2 ? <u key={i}>{part}</u> : <span key={i}>{part}</span>)}</p>
      <ol className="ml-5 mt-2 list-[upper-alpha] space-y-1 text-sm leading-6 text-slate-700">
        {example.options.map((option, i) => <li key={i}>{option}</li>)}
      </ol>
      <details className="mt-3 rounded-xl bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-bold text-blue-700">Show answer and explanation</summary>
        <p className="mt-2 text-sm font-semibold">Answer: {example.options[example.answer]}</p>
        <p className="mt-1 text-sm leading-6 text-slate-700">{example.explanation}</p>
      </details>
      <Link href={paper === "capf-p1" ? "/pyqs/capf" : `/mock-tests/cds/sample-questions#${paper === "cds-gk" ? "gk" : "english"}`}
        className="mt-3 inline-block text-sm font-semibold text-blue-700 underline">
        {paper === "capf-p1" ? "Explore CAPF Paper I PYQs" : "See more worked examples"}
      </Link>
    </section>
  );
}

export default function PublicMockSummary({ paper }: { paper: SummaryPaper }) {
  const isCapf = paper === "capf-p1";
  const label = MOCK_PAPER_COPY[paper].label;
  const pricingEnabled = walletEnabled();
  const faqs = pricingEnabled
    ? [[`How do I unlock a ${label} mock?`, "The mock card shows whether the test is free or requires a one-time coin unlock. Sign in to start, resume or review an attempt."], ...FAQS[paper].slice(1)]
    : FAQS[paper];
  return (
    <div className="bg-slate-50"><section aria-labelledby="mock-summary-title" className="mx-auto max-w-5xl space-y-6 px-4 pb-12 text-slate-900 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 id="mock-summary-title" className="text-2xl font-black">{pricingEnabled ? "" : "Free "}{label} full-length mock test</h2>
        <p className="mt-4 text-sm leading-6 text-slate-700">
          {isCapf ? "Built around UPSC CAPF Paper I patterns and previous-year themes, with original questions. This is independent practice, not an official UPSC paper." : "Questions are original and written in the latest UPSC pattern. This is independent practice, not an official UPSC paper."}
          After you submit, review your score, topic-wise accuracy and explanations.
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
          {isCapf ? (
            <>
              <Link href="/mock-tests" className="text-blue-700 underline">All defence mock tests</Link>
              <Link href="/pyqs/capf" className="text-blue-700 underline">CAPF previous year questions</Link>
              <Link href="/exams/capf" className="text-blue-700 underline">CAPF exam guide</Link>
            </>
          ) : (
            <>
              <Link href="/mock-tests/cds" className="text-blue-700 underline">All CDS mock tests</Link>
              <Link href="/mock-tests/cds/sample-questions" className="text-blue-700 underline">CDS sample questions with answers</Link>
              <Link href="/pyqs/cds" className="text-blue-700 underline">CDS previous year questions</Link>
              <Link href="/exams/cds" className="text-blue-700 underline">CDS exam guide</Link>
              <Link href={mockCatalogueHref(paper === "cds-gk" ? "cds-english" : "cds-gk")} className="text-blue-700 underline">
                {paper === "cds-gk" ? "CDS English mock" : "CDS GK mock"}
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-black">{label} mock test: frequently asked questions</h2>
        <dl className="mt-4 space-y-4">
          {faqs.map(([q, a]) => (
            <div key={q}><dt className="font-bold">{q}</dt><dd className="mt-1 text-sm leading-6 text-slate-700">{a}</dd></div>
          ))}
        </dl>
      </div>
    </section></div>
  );
}
