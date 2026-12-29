import type { Metadata } from "next";
import ContentHero from "@/components/content/ContentHero";
import ReadTabs from "@/components/content/ReadTabs";
import Link from "@/components/common/AppLink";
import { ArrowRight, BookOpen } from "lucide-react";
import LibraryShelf from "@/components/library/LibraryShelf";
import { booksForExam } from "@/lib/library/books";
import { MONTHLY_CAPSULES, capsulePageSrc } from "@/lib/monthly-capsules";
import { pageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Free Library: Revision eBooks for CDS, CAPF, NDA, AFCAT",
  description:
    "Free subject-wise revision eBooks for CDS, CAPF (AC), NDA and AFCAT — Polity and Biology mapped to UPSC previous-year questions, with practice MCQs and an instant score card. Read online, no sign-in.",
  path: "/library",
});

export default function LibraryPage() {
  const books = booksForExam(null);
  const capsules = [...MONTHLY_CAPSULES].sort((a, b) => (a.edition < b.edition ? 1 : -1));

  return (
    <main className="min-h-screen bg-field">
      <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <ContentHero
          above={<ReadTabs active="library" />}
          eyebrow="Library"
          title="Revision eBooks, free to read"
          lede="Subject-wise eBooks built from UPSC previous-year questions for CDS, CAPF (AC), NDA and AFCAT. Read online, then attempt the practice MCQs at the end for an instant score card and topic-wise analysis. No sign-in needed."
        />

        <div className="mt-8">
          <h2 className="sr-only">Subject eBooks</h2>
          <LibraryShelf books={books} />
        </div>

        {capsules.length > 0 && (
          <section aria-labelledby="capsules-title" className="mt-12">
            <h2 id="capsules-title" className="text-lg font-black tracking-tight text-slate-950">Monthly current affairs capsules</h2>
            <p className="dp-description mt-1 text-sm text-slate-600">The whole month, subject-wise, with exam hooks and practice MCQs.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {capsules.map((c) => (
                <Link
                  key={c.edition}
                  href={`/current-affairs/monthly/${c.edition}`}
                  className="group flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small static cover */}
                  <img src={capsulePageSrc(c.edition, 1)} alt="" width={72} height={102} loading="lazy" draggable={false}
                    className="h-[102px] w-[72px] shrink-0 rounded-md object-cover ring-1 ring-slate-200" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">Monthly capsule</p>
                    <p className="mt-1 font-black text-slate-950">{c.label}</p>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-blue-700">
                      Read online <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="mt-12 inline-flex items-center gap-2 text-xs font-medium text-slate-500">
          <BookOpen className="h-4 w-4" aria-hidden="true" /> eBooks are read online on Defence Pathshala and are for personal study.
        </p>
      </section>
    </main>
  );
}
