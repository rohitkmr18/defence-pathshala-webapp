import Link from "@/components/common/AppLink";
import { ChevronDown } from "lucide-react";
import { COURSES, rupees } from "@/lib/learn/catalogue";
import { WEIGHTAGE_HEADS, WEIGHTAGE_NOTE, hubFaqs, weightageRows } from "@/lib/learn/course-facts";

const box = "overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm";
const head = "whitespace-nowrap px-4 py-3 text-xs font-bold text-slate-600 sm:px-5";
const cell = "whitespace-nowrap px-4 py-3 tabular-nums text-slate-700 sm:px-5";
const title = "text-xl font-black tracking-tight text-ink sm:text-2xl";

/** Below the shop front for signed-out visitors: the numbers a student compares before choosing. */
export default function CoursesGuide() {
  return (
    <>
      <section aria-labelledby="weightage-title" className="space-y-3">
        <h2 id="weightage-title" className={title}>Science questions in each paper</h2>
        <div className={box} tabIndex={0} role="region" aria-labelledby="weightage-title">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-field"><tr>{["Subject", ...WEIGHTAGE_HEADS].map((h) => <th key={h} scope="col" className={head}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {weightageRows().map((r) => (
                <tr key={r.label}><th scope="row" className={`${cell} font-extrabold text-ink`}>{r.label}</th>{r.cells.map((v, i) => <td key={i} className={cell}>{v}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">{WEIGHTAGE_NOTE}</p>
      </section>

      <section aria-labelledby="compare-title" className="space-y-3">
        <h2 id="compare-title" className={title}>Compare the courses</h2>
        <div className={box} tabIndex={0} role="region" aria-labelledby="compare-title">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-field"><tr>{["Course", "Videos", "Total video", "MCQs", "Price", "Access"].map((h) => <th key={h} scope="col" className={head}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {COURSES.map((c) => (
                <tr key={c.sku}>
                  <th scope="row" className={cell}><Link href={`/learn/courses/${c.sku}`} className="font-extrabold text-blue-700 underline underline-offset-4">{c.title} course</Link></th>
                  {[c.stats.videos, `${c.stats.minutes} min`, c.stats.mcqs, rupees(c.pricePaise), `${c.accessDays} days`].map((v, i) => <td key={i} className={cell}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="hub-faq-title" className="space-y-3">
        <h2 id="hub-faq-title" className={title}>Common questions</h2>
        <div className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white shadow-sm">
          {hubFaqs().map((f) => (
            <details key={f.q} className="group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-ink">{f.q}<ChevronDown aria-hidden className="size-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" /></summary>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
