import MathText from "@/components/common/MathText";
import { parseMatchStem } from "@/lib/mock/match-list";
import { splitMatchingStem } from "@/lib/sectional-matching";

export default function SectionalQuestionText({ text, className = "" }: { text: string; className?: string }) {
  const explicit = parseMatchStem(text);
  const match = explicit ? {
    lead: explicit.intro,
    columns: [explicit.left, explicit.right].map(list => ({ heading: list.title, entries: list.items })),
    closing: explicit.prompt,
  } : splitMatchingStem(text);
  const wrap = "min-w-0 max-w-full whitespace-pre-line [overflow-wrap:anywhere] [&_.katex-display]:overflow-x-auto";
  if (!match) return <p className={`${wrap} overflow-x-auto font-semibold leading-relaxed ${className}`}><MathText text={text} /></p>;
  return <div className={`${wrap} ${className}`}>
    <p className="font-semibold leading-relaxed"><MathText text={match.lead} /></p>
    <div className="mt-3 grid min-w-0 items-start gap-3 sm:grid-cols-2">
      {match.columns.map((column,index) => {
        const heading = column.heading || (index === 0 ? "List I" : "List II");
        return <div key={index} className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-slate-900 sm:px-4">
          <p className="text-xs font-extrabold tracking-wide text-slate-600"><MathText text={heading} /></p>
          <ul aria-label={heading} className="mt-2 space-y-1.5">
            {column.entries.map(entry=><li key={entry.label} className="flex min-w-0 items-start gap-2 text-sm leading-relaxed">
              <span className="min-w-6 shrink-0 rounded-md bg-white px-1.5 text-center font-mono font-bold text-slate-800 ring-1 ring-inset ring-slate-200">{entry.label}</span>
              <span className="min-w-0 overflow-x-auto"><MathText text={entry.text} /></span>
            </li>)}
          </ul>
        </div>;
      })}
    </div>
    {match.closing && <p className="mt-3 text-sm font-semibold text-slate-700"><MathText text={match.closing} /></p>}
  </div>;
}
