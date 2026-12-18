import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { courseBySku, learnPilotOn, rupees } from "@/lib/learn/catalogue";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ sku: string }> }): Promise<Metadata> {
  const c = courseBySku((await params).sku);
  return { title: c ? `${c.title} course catalogue` : "Course catalogue", robots: { index: false, follow: false } };
}

/** A two-page A4 course catalogue, built from the same data as the course page. Save it as a PDF from the print dialog. */
export default async function Catalogue({ params }: { params: Promise<{ sku: string }> }) {
  const c = courseBySku((await params).sku);
  if (!learnPilotOn() || !c) notFound();
  return (
    <main className="mx-auto max-w-[210mm] space-y-6 p-4 text-ink print:m-0 print:max-w-none print:space-y-0 print:p-0">
      <style>{`@page { size: A4; margin: 0 } @media print { body * { visibility: hidden } #catalogue, #catalogue * { visibility: visible } #catalogue { position: absolute; inset: 0 } }`}</style>
      <div className="flex justify-end print:hidden"><PrintButton /></div>
      <div id="catalogue">
        <section className="relative flex min-h-[297mm] flex-col justify-between overflow-hidden bg-ink p-[16mm] text-white" style={{ breakAfter: "page", WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
          <div aria-hidden className="dp-blueprint absolute inset-0" />
          <div className="relative">
            <p className="font-mono text-xs font-bold uppercase tracking-[.25em] text-brass-soft">Defence Pathshala · Learn</p>
            <h1 className="mt-6 text-7xl font-black tracking-tight">{c.title}</h1>
            <p className="mt-3 text-2xl font-semibold text-brass-soft">{c.tagline}</p>
            <p className="mt-4 text-lg text-slate-300">{c.exams.join(" · ")}</p>
          </div>
          <div className="relative grid grid-cols-2 gap-4">
            {[[`${c.stats.videos}`, "video lessons"], [`${c.stats.minutes} min`, "of focused video"], [`${c.stats.readings}`, "revision sheets + ebook"], [c.stats.mcqs, "practice MCQs"]].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/[.07] p-5 ring-1 ring-white/15"><p className="text-4xl font-black">{v}</p><p className="text-slate-300">{l}</p></div>
            ))}
          </div>
          <div className="relative flex items-end justify-between">
            <div><p className="text-6xl font-black text-brass-soft">{rupees(c.pricePaise)}</p><p className="text-slate-300">One-time payment · {c.accessDays} days of access</p></div>
            <p className="text-right text-sm text-slate-400">defencepathshala.in/learn</p>
          </div>
        </section>
        <section className="min-h-[297mm] bg-white p-[16mm]" style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}>
          <h2 className="text-3xl font-black">The {c.modules.length}-module roadmap</h2>
          <p className="mt-1 text-slate-600">Every lesson: watch a short video, revise the sheet, practise exam-style MCQs. Every module ends in a graded test.</p>
          <ol className="mt-6 space-y-3">
            {c.modules.map((m, i) => (
              <li key={m.title} className="flex gap-4 rounded-2xl border border-slate-200 p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink font-mono text-lg font-black text-brass-soft">{String(i + 1).padStart(2, "0")}</span>
                <span><span className="block text-lg font-extrabold">{m.title}</span><span className="block text-slate-600">{m.blurb}</span><span className="mt-1 block text-xs text-slate-500">{m.lessons.join(" · ")}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-slate-500">Lesson and quiz coverage varies by exam path. The trailer and the whole first lesson are free.</p>
        </section>
      </div>
    </main>
  );
}
