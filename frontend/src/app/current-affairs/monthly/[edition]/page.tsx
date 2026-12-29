import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import MonthlyCapsuleReader from "@/components/current-affairs/MonthlyCapsuleReader";
import { MONTHLY_CAPSULES, capsulePageSrc, getMonthlyCapsule } from "@/lib/monthly-capsules";
import { pageMetadata } from "@/lib/seo-metadata";
import ContentHero from "@/components/content/ContentHero";

export const dynamicParams = false;

export function generateStaticParams() {
  return MONTHLY_CAPSULES.map((c) => ({ edition: c.edition }));
}

export async function generateMetadata({ params }: { params: Promise<{ edition: string }> }): Promise<Metadata> {
  const { edition } = await params;
  const capsule = getMonthlyCapsule(edition);
  if (!capsule) return {};
  return pageMetadata({
    title: edition === "2026-11" ? "November 2026 Current Affairs Capsule | 40 MCQs" : `${capsule.title}: Read Online for AFCAT, CDS, NDA, CAPF`,
    description: edition === "2026-11" ? "Revise November 2026 current affairs for NDA, CDS, AFCAT and CAPF. Read 5 pages free online. The 48-page capsule includes 40 MCQs and an answer key with exam traps." : capsule.description,
    path: `/current-affairs/monthly/${capsule.edition}`,
    type: "article",
    image: capsulePageSrc(capsule.edition, 1),
    imageAlt: capsule.title,
    imageWidth: capsule.pageWidth,
    imageHeight: capsule.pageHeight,
  });
}

export default async function MonthlyCapsulePage({ params }: { params: Promise<{ edition: string }> }) {
  const { edition } = await params;
  const capsule = getMonthlyCapsule(edition);
  if (!capsule) notFound();

  return (
    <main className="min-h-screen bg-field">
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <Link href="/current-affairs" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All Current Affairs
        </Link>

        <div className="mt-6"><ContentHero eyebrow="Monthly Capsule" title={capsule.title} lede={capsule.description}>
          <ul className="flex flex-wrap gap-2">
            {capsule.highlights.map((h) => (
              <li key={h} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 ring-1 ring-white/15">{h}</li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Read online on Defence Pathshala. Use Contents to jump to any section.
          </p>
        </ContentHero></div>

        {edition === "2026-11" && (
          <section aria-labelledby="november-capsule-preview" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 id="november-capsule-preview" className="text-base font-bold text-slate-950">November 2026 revision and practice</h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              Read the first 5 pages free, including the month at a glance and 10 numbers to remember.
              The full 48-page capsule groups 74 dated stories by subject and includes 40 practice MCQs with an answer key and common traps.
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              Looking for news by date instead?{" "}
              <Link href="/current-affairs/month/2026-11" className="font-semibold text-blue-700 underline underline-offset-2">
                Browse the November 2026 daily current affairs archive
              </Link>.
            </p>
          </section>
        )}

        <div className="mt-6">
          <MonthlyCapsuleReader capsule={capsule} />
        </div>

        <nav aria-label="Sections in this capsule" className="mx-auto mt-10 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-slate-950">In this capsule</h2>
          <ol className="mt-3 grid gap-x-6 gap-y-2 text-sm text-slate-700 sm:grid-cols-2">
            {capsule.sections.map((s) => (
              <li key={s.title} className="flex justify-between gap-3 border-b border-slate-100 py-1.5">
                <span>{s.title}</span>
                <span className="font-mono text-xs text-slate-500">p. {s.page}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/current-affairs/month/${capsule.edition}`} className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700">
              Daily editions for {capsule.label}
            </Link>
            <Link href="/current-affairs" className="inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700">
              Today&apos;s current affairs
            </Link>
          </div>
        </nav>
      </section>
    </main>
  );
}
