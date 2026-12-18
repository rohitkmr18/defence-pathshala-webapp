"use client";
import { useState } from "react";
import { BookOpenText, ChevronDown, Download } from "lucide-react";
import type { CatalogueCourse } from "@/lib/learn/catalogue";

/** The designed catalogue PDF, page by page as images (like a revision sheet), with the original PDF to download. */
export default function CatalogueViewer({ course: c }: { course: CatalogueCourse }) {
  const [all, setAll] = useState(c.cataloguePages <= 3);
  if (!c.cataloguePages) {
    return (
      <section aria-labelledby="catalogue-title" className="flex flex-wrap items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink text-brass-soft"><BookOpenText aria-hidden className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h2 id="catalogue-title" className="font-black text-ink">{c.title} course catalogue</h2>
          <p className="text-sm text-slate-600">The full catalogue PDF opens here, ready to read and download. Coming soon.</p>
        </div>
      </section>
    );
  }
  const pdf = `/learn/catalogue/${c.sku}.pdf`;
  const pages = Array.from({ length: all ? c.cataloguePages : 1 }, (_, i) => `/learn/catalogue/${c.sku}/page-${i + 1}.webp`);
  return (
    <section aria-labelledby="catalogue-title" className="space-y-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink text-brass-soft"><BookOpenText aria-hidden className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h2 id="catalogue-title" className="font-black text-ink">{c.title} course catalogue</h2>
          <p className="text-sm text-slate-600">Everything inside the course, module by module. {c.cataloguePages} pages.</p>
        </div>
        <a href={pdf} download={`Defence-Pathshala-${c.title}-Catalogue.pdf`} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-extrabold text-white hover:bg-ink-3"><Download aria-hidden className="size-4" /> Download PDF</a>
      </div>
      <div className="space-y-3">
        {pages.map((src, i) => (
          <figure key={src} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img className="w-full" src={src} alt={`${c.title} course catalogue, page ${i + 1}`} loading={i ? "lazy" : "eager"} />
            <figcaption className="border-t border-slate-100 px-4 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">Page {i + 1} of {c.cataloguePages}</figcaption>
          </figure>
        ))}
      </div>
      {c.cataloguePages > 1 && !all && (
        <button type="button" onClick={() => setAll(true)} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-extrabold text-ink hover:border-ink/40">
          Show all {c.cataloguePages} pages <ChevronDown aria-hidden className="size-4" />
        </button>
      )}
    </section>
  );
}
