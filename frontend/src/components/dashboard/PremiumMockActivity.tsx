"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight, ClipboardCheck, Clock3, Layers3 } from "lucide-react";
import { DP_MOCKS_ENABLED, useMockAttempts } from "@/lib/mock/attempts";
import { mockSessionHref } from "@/lib/mock/papers";
import type { LearnerIntelligence } from "@/lib/learner-intelligence";

const scoreLabel = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export default function PremiumMockActivity({ activity, offerResume = false, showSectionals, sectionalOnly = false }: {
  activity: Pick<NonNullable<LearnerIntelligence["premiumMocks"]>, "full" | "sectional"> | undefined;
  offerResume?: boolean;
  showSectionals: boolean;
  sectionalOnly?: boolean;
}) {
  const { attempts } = useMockAttempts(offerResume && DP_MOCKS_ENABLED);
  const resume = attempts?.find(attempt => attempt.status === "IN_PROGRESS");
  if ((!activity && !resume) || (sectionalOnly && !showSectionals)) return null;

  const modes = activity ? [
    ...(!sectionalOnly ? [{ title: "Full mocks", Icon: ClipboardCheck, data: activity.full }] : []),
    ...(showSectionals ? [{ title: "Sectional tests", Icon: Layers3, data: activity.sectional }] : []),
  ] : [];

  return (
    <section aria-labelledby="premium-mock-activity" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-800">DP premium mocks</p>
      <h2 id="premium-mock-activity" className="mt-1 text-lg font-black text-ink">{sectionalOnly ? "Sectional performance" : "Mock performance"}</h2>
      {resume && (
        <Link href={mockSessionHref(resume.paperId, resume.sessionId)} className="mt-4 flex min-h-11 items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-950 hover:bg-amber-100">
          <Clock3 className="size-4 shrink-0" aria-hidden />
          <span className="min-w-0 break-words">{resume.expired ? "Open timed attempt" : "Resume full mock"}: {resume.title}</span>
          <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden />
        </Link>
      )}
      {activity && <div className={`mt-4 grid gap-3 ${modes.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {modes.map(({ title, Icon, data }) => {
          const result = data.latest;
          const count = data.submittedCount;
          return <article aria-label={title} key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-field/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-ink"><Icon className="size-4 text-amber-800" aria-hidden />{title}</h3>
              <p className="font-mono text-xs tabular-nums text-slate-600">{count} submitted</p>
            </div>
            {result ? <>
              <p className="mt-3 break-words text-sm font-bold text-slate-800">{result.title}</p>
              <dl className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <div>
                  <dt className="text-xs text-slate-600">Latest net score</dt>
                  <dd className="mt-0.5 text-xl font-black tabular-nums text-ink">{scoreLabel.format(result.score)} <span className="text-xs font-semibold text-slate-600">/ {scoreLabel.format(result.maxMarks)}</span></dd>
                </div>
                {result.accuracy != null && <div>
                  <dt className="text-xs text-slate-600">Accuracy</dt>
                  <dd className="mt-0.5 text-xl font-black tabular-nums text-ink">{result.accuracy}%</dd>
                </div>}
              </dl>
              <Link href={result.href} aria-label={`Review analysis for ${result.title}`} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-blue-700 hover:underline">
                Review analysis <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </> : <p className="mt-3 text-sm text-slate-600">Scores appear here after a {title === "Full mocks" ? "full mock" : "sectional test"} is submitted.</p>}
          </article>;
        })}
      </div>}
    </section>
  );
}
