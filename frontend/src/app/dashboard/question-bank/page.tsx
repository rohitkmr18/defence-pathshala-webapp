import { Suspense } from "react";
import { getQuestionBankMeta } from "@/lib/question-bank";
import DecodePyqTabs from "@/components/layout/DecodePyqTabs";
import QuestionBankExplorer from "@/components/question-bank/QuestionBankExplorer";
import DecodeOverview from "@/components/decode/DecodeOverview";
import PracticeMockCta from "@/components/mock/PracticeMockCta";
import { getDecodeInsights } from "@/lib/decode-insights";
import { paperTabInfo, parseSeparatePaperTab } from "@/lib/exam-registry";

export const metadata = {
  title: "Decode PYQs: Explore – Defence Pathshala",
  description:
    "Explore UPSC question patterns across exams, years, cycles, subjects, topics and difficulty using the proprietary PYQ Intelligence database.",
};

export const dynamic = "force-dynamic";

export default async function QuestionBankPage({ searchParams }: { searchParams: Promise<{ paper?: string | string[] }> }) {
  const { paper } = await searchParams;
  const paperValue = Array.isArray(paper) ? paper[0] : paper;
  const tab = parseSeparatePaperTab(paperValue ?? null);
  const [meta, insights] = await Promise.all([getQuestionBankMeta(paperValue), getDecodeInsights(tab)]);

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <DecodePyqTabs />
        {insights.length > 0 ? (
          <div className="mb-8">
            <DecodeOverview key={tab ?? "gs"} exams={insights} paper={tab} paperLabel={paperTabInfo(tab).paperLabel} />
          </div>
        ) : (
          <div className="mb-8"><PracticeMockCta paper={tab} /></div>
        )}
        <Suspense
          fallback={
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="animate-pulse space-y-6">
                <div className="h-6 w-48 rounded bg-slate-200" />
                <div className="flex gap-3">
                  <div className="h-10 w-24 rounded-full bg-slate-100" />
                  <div className="h-10 w-24 rounded-full bg-slate-100" />
                </div>
                <div className="h-64 rounded-2xl bg-slate-100" />
              </div>
            </div>
          }
        >
          <QuestionBankExplorer meta={meta} />
        </Suspense>
      </div>
    </main>
  );
}