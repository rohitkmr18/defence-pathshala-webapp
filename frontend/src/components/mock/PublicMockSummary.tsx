import Link from "next/link";
import { loadCapfPublicMocks, loadCdsPublicMocks } from "@/lib/public-mock-inventory";
import { MOCK_PAPER_COPY, mockCatalogueHref, type MockPaperId } from "@/lib/mock/papers";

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

/**
 * Server-rendered, crawlable summary of the published mock(s) for one CDS paper.
 * The interactive catalogue above it loads in the browser; this block is plain HTML in the
 * first response so search engines and AI crawlers can read what the mock is.
 */
export default async function PublicMockSummary({ paper }: { paper: SummaryPaper }) {
  const all = paper === "capf-p1" ? await loadCapfPublicMocks() : await loadCdsPublicMocks();
  const tests = (all ?? []).filter((t) => t.paper_id === paper);
  const isCapf = paper === "capf-p1";
  const label = MOCK_PAPER_COPY[paper].label;
  const faqs = FAQS[paper];
  return (
    <div className="bg-slate-50"><section aria-labelledby="mock-summary-title" className="mx-auto max-w-5xl space-y-6 px-4 pb-12 text-slate-900 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 id="mock-summary-title" className="text-2xl font-black">Free {label} full-length mock test</h2>
        {tests.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {tests.map((t) => (
              <li key={t.id} className="rounded-xl border border-slate-100 p-4">
                <h3 className="text-lg font-bold">{t.title}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {t.expected_questions} questions · {Math.round(t.duration_seconds / 60)} minutes · {Number(t.max_marks).toFixed(0)} marks · UPSC-style negative marking
                </p>
              </li>
            ))}
          </ul>
        ) : null}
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
