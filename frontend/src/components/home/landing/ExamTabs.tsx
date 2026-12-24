import { RING } from "./ui";

/** Small exam switch for one section: it changes what that section shows, not the exam picked at the top. */
export default function ExamTabs({ label, exams, active, onPick }: { label: string; exams: { slug: string; label: string }[]; active: string; onPick: (slug: string) => void }) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 [scrollbar-width:none]">
      {exams.map((e) => (
        <button key={e.slug} role="tab" type="button" aria-selected={e.slug === active} onClick={() => onPick(e.slug)}
          className={`min-h-10 whitespace-nowrap rounded-lg px-3 text-sm font-bold transition-colors focus-visible:-outline-offset-2 sm:px-4 ${RING} ${e.slug === active ? "bg-white text-ink shadow-sm" : "text-ink/75 hover:text-ink"}`}>{e.label}</button>
      ))}
    </div>
  );
}
