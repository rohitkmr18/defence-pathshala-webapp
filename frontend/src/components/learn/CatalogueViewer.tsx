"use client";
import { useEffect, useState } from "react";
import { BookOpenText, ChevronDown, Download } from "lucide-react";
import type { CatalogueCourse } from "@/lib/learn/catalogue";

/**
 * One tidy row under the trailer. Tapping it opens the designed catalogue page by page
 * (like a revision sheet); the original PDF can be downloaded from inside the open viewer.
 */
export default function CatalogueViewer({ course: c }: { course: CatalogueCourse }) {
  const [open, setOpen] = useState(false);
  const ready = c.cataloguePages > 0;
  const pdf = `/learn/catalogue/${c.sku}.pdf`;
  // Arriving from "Course catalogue" on Learn home (#catalogue): open it and bring it into view.
  useEffect(() => {
    if (!ready) return;
    const go = () => {
      if (window.location.hash !== "#catalogue") return;
      setOpen(true);
      const scroll = () => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      requestAnimationFrame(scroll);
      setTimeout(scroll, 350);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [ready]);
  return (
    <section aria-label={`${c.title} course catalogue`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => ready && setOpen((v) => !v)}
        aria-expanded={open}
        disabled={!ready}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 disabled:cursor-default disabled:hover:bg-white"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-brass-soft"><BookOpenText aria-hidden className="size-4" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-ink">Course catalogue</span>
          <span className="block text-xs text-slate-500">{ready ? `${c.cataloguePages} pages · everything inside the course` : "Coming soon"}</span>
        </span>
        {ready && <ChevronDown aria-hidden className={`size-5 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />}
      </button>
      {open && (
        <div className="space-y-3 border-t border-slate-100 bg-field p-3 sm:p-4">
          {Array.from({ length: c.cataloguePages }, (_, i) => (
            <figure key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img className="w-full" src={`/learn/catalogue/${c.sku}/page-${i + 1}.webp`} alt={`${c.title} course catalogue, page ${i + 1}`} loading={i ? "lazy" : "eager"} />
              <figcaption className="border-t border-slate-100 px-4 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">Page {i + 1} of {c.cataloguePages}</figcaption>
            </figure>
          ))}
          <a href={pdf} download={`Defence-Pathshala-${c.title}-Catalogue.pdf`} className="flex items-center justify-center gap-1.5 py-1 text-sm font-bold text-blue-700 hover:underline">
            <Download aria-hidden className="size-4" /> Save as PDF
          </a>
        </div>
      )}
    </section>
  );
}
