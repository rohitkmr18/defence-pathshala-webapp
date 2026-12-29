import Link from "@/components/common/AppLink";
import { MOCK_PAPER_COPY, mockCatalogueHref, type MockPaperId } from "@/lib/mock/papers";

import { walletEnabled } from "@/lib/wallet/config";

type SummaryPaper = Extract<MockPaperId, "cds-gk" | "cds-english" | "capf-p1" | "nda-maths" | "nda-gat">;

const FAQS: Record<SummaryPaper, [string, string][]> = {
  "capf-p1": [
    ["Is this CAPF Paper I mock test free?", "Yes. The CAPF (AC) Paper I full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the CAPF AC Paper I pattern?", "Paper I (General Ability and Intelligence) has 125 multiple-choice questions, 250 marks and a duration of 2 hours. This mock follows that format."],
    ["Is there negative marking?", "Yes. Each correct answer earns 2 marks and each wrong answer costs one-third of that, so two-thirds of a mark. Unanswered questions score zero."],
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
  "nda-maths": [
    ["Is this NDA Mathematics mock test free?", "Yes. The NDA Mathematics full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the NDA Mathematics paper pattern?", "The UPSC NDA Mathematics paper has 120 questions, 300 marks and a duration of 2 hours 30 minutes. This mock follows that format."],
    ["Is there negative marking?", "Yes. Each correct answer earns 2.5 marks and each wrong answer costs one-third of that, about 0.83 marks. Unanswered questions score zero."],
    ["Are the questions available in Hindi?", "Yes. Every question has English and Hindi text, and you can switch language during the test without losing your answers."],
    ["What do I get after the test?", "Your score, negative marks, accuracy by Mathematics topic and a worked explanation for every question."],
  ],
  "nda-gat": [
    ["Is this NDA GAT mock test free?", "Yes. The NDA GAT full mock is free. Sign in to start, resume or review your attempt."],
    ["What is the NDA GAT paper pattern?", "The UPSC NDA General Ability Test has 150 questions, 600 marks and a duration of 2 hours 30 minutes: 50 English questions in Part A and 100 General Knowledge questions in Part B."],
    ["Is there negative marking?", "Yes. Every question carries 4 marks and each wrong answer costs one-third of that, about 1.33 marks. Unanswered questions score zero."],
    ["Are the GK questions available in Hindi?", "Yes. The General Knowledge questions have English and Hindi text. The English section is in English only, as in the real paper."],
    ["What do I get after the test?", "Your score, negative marks, accuracy by English topic and GK subject, and an explanation for every question."],
  ],
};

export default function PublicMockSummary({ paper }: { paper: SummaryPaper }) {
  const isCapf = paper === "capf-p1";
  const isNda = paper === "nda-maths" || paper === "nda-gat";
  const label = MOCK_PAPER_COPY[paper].label;
  const pricingEnabled = walletEnabled();
  const format = {
    "capf-p1": "125 questions · 250 marks · 2 hours",
    "cds-gk": "120 questions · 100 marks · 2 hours",
    "cds-english": "120 questions · 100 marks · 2 hours · English only",
    "nda-maths": "120 questions · 300 marks · 2 hours 30 minutes",
    "nda-gat": "150 questions · 600 marks · 2 hours 30 minutes",
  }[paper];
  const faqs = pricingEnabled
    ? [[`How do I unlock a ${label} mock?`, "The mock card shows whether the test is free or requires a one-time coin unlock. Sign in to start, resume or review an attempt."], ...FAQS[paper].slice(1)]
    : FAQS[paper];
  return (
    <div className="bg-slate-50"><section aria-labelledby="mock-summary-title" className="mx-auto max-w-5xl space-y-6 px-4 pb-12 text-slate-900 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 id="mock-summary-title" className="text-2xl font-black">{pricingEnabled ? "" : "Free "}{label} full-length mock test</h2>
        <p className="mt-2 text-sm font-semibold text-slate-700">Paper format: {format}</p>
        <p className="dp-description mt-4 text-sm leading-6 text-slate-700">
          {isNda ? "Questions are original and written in the latest UPSC NDA pattern. This is independent practice, not an official UPSC paper. " : isCapf ? "Built around UPSC CAPF Paper I patterns and previous-year themes, with original questions. This is independent practice, not an official UPSC paper." : "Questions are original and written in the latest UPSC pattern. This is independent practice, not an official UPSC paper."}{" "}
          After you submit, review your score, topic-wise accuracy and explanations.
        </p>
        <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
          {isNda ? (
            <>
              <Link href="/mock-tests/nda" className="text-blue-700 underline">All NDA mock tests</Link>
              <Link href="/mock-tests/nda/sample-questions" className="text-blue-700 underline">NDA sample questions with answers</Link>
              <Link href="/pyqs/nda" className="text-blue-700 underline">NDA previous year questions</Link>
              <Link href="/exams/nda" className="text-blue-700 underline">NDA exam guide</Link>
              <Link href={mockCatalogueHref(paper === "nda-maths" ? "nda-gat" : "nda-maths")} className="text-blue-700 underline">
                {paper === "nda-maths" ? "NDA GAT mock" : "NDA Mathematics mock"}
              </Link>
            </>
          ) : isCapf ? (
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
