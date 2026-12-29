import Link from "@/components/common/AppLink";
import { ArrowRight, Timer } from "lucide-react";
import type { SeparatePaperTabId } from "@/lib/exam-registry";
import { practiceMockDestination } from "@/lib/mock/practice-cta";

export default function PracticeMockCta({ exams = [], paper }: { exams?: readonly string[]; paper?: SeparatePaperTabId | null }) {
  const { href, label } = practiceMockDestination(exams, paper);
  return (
    <aside aria-label="Timed mock practice" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex min-w-0 items-start gap-3">
        <Timer aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-blue-700" />
        <div>
          <p className="text-sm font-bold text-slate-900">Ready for a timed mock?</p>
          <p className="dp-description text-xs leading-relaxed text-slate-600">See where you lost marks after you submit.</p>
        </div>
      </div>
      <Link href={href} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-bold text-blue-800 transition hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
        <span>{label}</span><ArrowRight aria-hidden="true" className="size-4 shrink-0" />
      </Link>
    </aside>
  );
}
