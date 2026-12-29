import { notFound } from "next/navigation";
import ContentHero from "@/components/content/ContentHero";
import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { CDS_DIAGNOSTIC_HREF } from "@/lib/mock/cds-diagnostic";
import {
  slugToExam,
  getExamCoverage,
  getYearCoverage,
  getCdsPaperAvailability,
  getNdaPaperAvailability,
} from "@/lib/seo-data";
import NdaPyqArchive from "@/components/public/NdaPyqArchive";
import { CAPF_P2_PATH, capfP2Stats } from "@/lib/capf-paper2-pyqs";
import { pageMetadata } from "@/lib/seo-metadata";
import Breadcrumbs from "@/components/public/Breadcrumbs";
import PyqEvidenceMatrix from "@/components/public/PyqEvidenceMatrix";
import { Calendar, ChevronRight, ArrowRight, Layers } from "lucide-react";

interface PageProps {
  params: Promise<{
    exam: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { exam } = await params;
  const examDb = slugToExam(exam);
  if (!examDb) return {};

  const coverage = await getExamCoverage(examDb);
  if (!coverage) return {};

  if (coverage.slug === "nda") {
    return {
      ...pageMetadata({
        title: "NDA PYQs – Mathematics & GAT Previous Year Questions",
        description: `Practise ${coverage.totalQuestions} UPSC NDA previous year questions for Mathematics and the General Ability Test, by year, subject and topic, with answers and explanations.`,
        path: "/pyqs/nda",
      }),
      robots: { index: true, follow: true },
    };
  }

  const label = coverage.slug === "capf" ? "CAPF AC" : "CDS";
  return {
    ...pageMetadata({
      title: coverage.slug === "cds"
        ? "CDS Previous Year Questions (PYQs) by Year & Topic"
        : `${label} PYQs – Previous Year Questions & Practice`,
      description: coverage.slug === "cds"
        ? "Find UPSC CDS previous year questions by year and GK topic. Browse without signing in and review available answers and explanations. Separate English and Maths practice."
        : "Practise UPSC CAPF AC PYQs for Paper I by year and subject, and browse every Paper II essay topic and for-and-against statement from the official papers.",
      path: `/pyqs/${coverage.slug}`,
    }),
    robots: { index: true, follow: true },
  };
}

export default async function ExamPyqArchivePage({ params }: PageProps) {
  const { exam } = await params;
  const examDb = slugToExam(exam);
  if (!examDb) {
    notFound();
  }

  const coverage = await getExamCoverage(examDb);
  if (!coverage) {
    notFound();
  }

  if (coverage.slug === "nda") {
    const [papers, ndaYears] = await Promise.all([
      getNdaPaperAvailability(),
      Promise.all(coverage.years.map((year) => getYearCoverage(coverage.exam, year.year))),
    ]);
    return <NdaPyqArchive coverage={coverage} papers={papers} years={ndaYears.filter((y): y is NonNullable<typeof y> => y !== null)} />;
  }

  const label = coverage.slug === "capf" ? "CAPF AC" : "CDS";
  const paperScope = coverage.slug === "cds" ? "General Knowledge (GK)" : "Paper I";
  const cdsPapers = coverage.slug === "cds" ? await getCdsPaperAvailability() : null;
  const yearBreakdowns = await Promise.all(coverage.years.map((year) => getYearCoverage(coverage.exam, year.year)));
  const eligibleYears = yearBreakdowns.filter((year): year is NonNullable<typeof year> => year !== null);
  const practiceHref = `/dashboard/practice?exam=${encodeURIComponent(coverage.exam)}&paper=gs&origin=seo_${coverage.slug}_archive`;
  const breadcrumb = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.defencepathshala.in/" },
      { "@type": "ListItem", position: 2, name: `${label} PYQs`, item: `https://www.defencepathshala.in/pyqs/${coverage.slug}` },
    ],
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
      <Breadcrumbs
        items={[
          { label: `${label} PYQs` },
        ]}
      />

      <div className="mb-8">
        <ContentHero
          eyebrow="UPSC previous year questions"
          title={`${label} PYQs – Previous Year Questions`}
          lede={coverage.slug === "cds" ? "Start with the CDS PYQ archive to browse General Knowledge questions by year or topic, with answers and explanations where available. Use the separate English and Elementary Mathematics practice options to revise those papers." : "Browse Paper I questions by year or subject, review available answers and explanations, and start focused practice."}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href={coverage.slug === "cds" ? "#choose-cds-paper" : practiceHref} className="inline-flex min-h-11 items-center rounded-xl bg-brass px-5 text-sm font-black text-ink hover:bg-brass-soft">{coverage.slug === "cds" ? "Choose CDS paper" : `Start ${label} PYQ practice`}</Link>
            <Link href={`/exams/${coverage.slug}`} className="text-sm font-semibold text-brass-soft hover:underline">Read the {label} exam guide</Link>
            {coverage.slug === "cds" && <Link href="/mock-tests/cds" className="text-sm font-semibold text-brass-soft underline">Explore CDS full mock tests</Link>}
            {coverage.slug === "cds" && sectionalRuntime() && <Link href={CDS_DIAGNOSTIC_HREF} className="text-sm font-semibold text-brass-soft underline">Try the 25-question CDS GK diagnostic</Link>}
            {coverage.slug === "capf" && <Link href="/mock/capf-p1" className="text-sm font-semibold text-brass-soft underline">Explore the CAPF Paper I mock test</Link>}
          </div>
        </ContentHero>
      </div>

      {coverage.slug === "cds" && cdsPapers && (
        <section id="choose-cds-paper" className="mb-10 scroll-mt-24" aria-labelledby="cds-paper-heading">
          <h2 id="cds-paper-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">Choose your CDS paper</h2>
          <p className="dp-description mb-4 mt-1 text-sm text-slate-600">Choose a paper directly. The year and subject archive below covers GK only.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { key: "gs", name: "General Knowledge", count: coverage.totalQuestions, href: "#archive-years" },
              { key: "english", name: "English", count: cdsPapers.english, href: "/dashboard/practice?exam=CDS&paper=english&origin=seo_cds_english" },
              { key: "maths", name: "Elementary Mathematics", count: cdsPapers.maths, href: "/dashboard/practice?exam=CDS&paper=maths&origin=seo_cds_maths" },
            ].map((paper) => (
              <div key={paper.key} className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
                <div>
                  <h3 className="font-bold text-slate-900">{paper.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {paper.count > 0 ? "Explore available questions and practice" : "Practice not yet available"}
                  </p>
                </div>
                {paper.count > 0 ? (
                  <Link href={paper.href} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">
                    {paper.key === "gs" ? "Browse GK PYQs" : "Practice " + paper.name}
                  </Link>
                ) : (
                  <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-600">No eligible questions yet</span>
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Counts reflect eligible database questions, not complete paper coverage.</p>
        </section>
      )}

      {coverage.slug === "capf" && (() => {
        const p2 = capfP2Stats();
        return (
          <section id="choose-capf-paper" className="mb-10 scroll-mt-24" aria-labelledby="capf-paper-heading">
            <h2 id="capf-paper-heading" className="text-xl font-bold text-slate-900 sm:text-2xl">Choose your CAPF AC paper</h2>
            <p className="mb-4 mt-1 text-sm text-slate-600">The year and subject archive below covers Paper I. Paper II essays and arguments have their own page.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="font-bold text-slate-900">Paper I · General Ability and Intelligence</h3>
                  <p className="mt-2 text-sm text-slate-600">{coverage.totalQuestions.toLocaleString()} objective questions with answers, by year and subject.</p>
                </div>
                <a href="#archive-years" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Browse Paper I PYQs</a>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="font-bold text-slate-900">Paper II · Essay (Q1) and Arguments (Q2)</h3>
                  <p className="mt-2 text-sm text-slate-600">{p2.essays} essay topics and {p2.arguments} for-and-against statements, {p2.firstYear}–{p2.lastYear}, from the official papers.</p>
                </div>
                <Link href={CAPF_P2_PATH} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Browse Paper II topics</Link>
              </div>
            </div>
          </section>
        );
      })()}

      <nav aria-label="Quick archive navigation" className="mb-8 flex flex-wrap gap-2">
        <a href="#archive-years" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Browse by year</a>
        <a href="#archive-subjects" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Browse by subject</a>
        <Link href={practiceHref} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">Start {paperScope} practice</Link>
      </nav>

      {/* Years section */}
      <section id="archive-years" className="mb-12 scroll-mt-24">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            {coverage.slug === "cds" ? "Browse GK by examination year" : "Select Examination Year"}
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {coverage.years.length} Years Available
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {coverage.years.map((y) => (
            <Link prefetch={false}
              key={y.year}
              href={`/pyqs/${coverage.slug}/${y.year}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-500 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition">
                    {y.year}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    {coverage.label}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  <strong className="text-slate-900">{y.count.toLocaleString()}</strong> questions
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
                <span>View Subjects</span>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Subject Distribution */}
      <section id="archive-subjects" className="mb-12 scroll-mt-24">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl flex items-center gap-2">
            <Layers className="h-5 w-5 text-blue-600" />
            Subject-Wise Question Overview
          </h2>
          <p className="dp-description text-sm text-slate-500 mt-1">
            Browse the {paperScope} subjects currently available in this archive.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coverage.subjects.map((sub) => (
            <div
              key={sub.slug}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-500 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <Link prefetch={false}
                      href={`/pyqs/${coverage.slug}/${sub.slug}`}
                      className="group"
                    >
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition">
                        {label} {sub.subject} PYQs
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-500 mt-1">
                      {sub.count} questions documented across all years
                    </p>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {sub.count}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <Link prefetch={false}
                  href={`/pyqs/${coverage.slug}/${sub.slug}`}
                  className="font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  View {label} {sub.subject} PYQs <ChevronRight className="h-3.5 w-3.5" />
                </Link>
                <Link prefetch={false}
                  href={`${practiceHref}&subject=${encodeURIComponent(sub.subject)}`}
                  className="font-semibold text-slate-500 hover:text-blue-600 flex items-center gap-0.5"
                >
                  Practice drill <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="archive-search-guide">
        <h2 id="archive-search-guide" className="text-xl font-bold text-slate-900">
          {coverage.slug === "cds" ? "How to practise CDS PYQ questions topic-wise" : "How to practise CAPF AC Paper I PYQs"}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">
          {coverage.slug === "cds"
            ? "For CDS GK previous year questions, select a year to review paper context or a subject to compare related concepts. English and Elementary Mathematics are available as separate practice options when questions are present in the library."
            : "For CAPF AC previous year questions, start with the available Paper I year archives, or choose a subject to practise related questions together. Paper II essay topics and argument statements are on the separate Paper II page."}
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-700">{coverage.slug === "cds" ? "Choose CDS GK subject PYQs for focused revision:" : "Choose CAPF AC Paper I subject PYQs for focused revision:"} {coverage.subjects.filter(sub => (coverage.slug === "cds" ? ["history", "polity", "economy"] : ["general-mental-ability", "science-technology", "geography"]).includes(sub.slug)).map((sub) => <Link prefetch={false} key={sub.slug} href={`/pyqs/${coverage.slug}/${sub.slug}`} className="mr-3 inline-block font-semibold text-blue-700 underline underline-offset-2">{label} {sub.subject} PYQs</Link>)}</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">
          <li>Choose an available year or subject from the archive above.</li>
          <li>Try each question before checking the available answer and explanation.</li>
          <li>Use the practice link to continue with that exam and subject selected; sign in if prompted.</li>
        </ol>
        <p className="dp-description mt-3 text-sm leading-6 text-slate-600">
          The counts and filters reflect currently eligible questions, not a guarantee of complete official question-paper coverage.
        </p>
      </section>

      <section className="mb-10 space-y-4" aria-labelledby="archive-help">
        <h2 id="archive-help" className="text-xl font-bold text-slate-900">How to use these {label} PYQs</h2>
        <p className="dp-description max-w-3xl text-sm leading-relaxed text-slate-600">
          Use year-wise browsing for paper context and subject pages to compare questions on the same area.
          Read an answer after attempting the question yourself; explanations are shown where available.
          The archive links directly to practice with your exam and subject selected.
        </p>
        <p className="dp-description max-w-3xl text-sm leading-relaxed text-slate-600">
          Built by Rohit Kumar, an IIT Kanpur alumnus and {coverage.slug === "cds" ? "four-time CDS written examination qualifier" : "UPSC CAPF AC AIR 163 rank holder"}.
          Defence Pathshala is an independent learning platform, not affiliated with or endorsed by UPSC or IIT Kanpur.
          {" "}<Link href="/about" className="font-semibold text-blue-700">About Defence Pathshala</Link>
        </p>
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">Which papers and years are included?</summary>
          <p className="dp-description mt-2 text-sm text-slate-600">This archive covers {paperScope}. The year and subject cards show current inventory; a listed year does not mean every paper or question is available.</p>
        </details>
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">Are all answers official UPSC answer keys?</summary>
          <p className="dp-description mt-2 text-sm text-slate-600">No blanket official-key claim is made. Check the answer, explanation and source information shown with each question; availability and verification status can vary.</p>
        </details>
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">{coverage.slug === "cds" ? "Is CDS PYQ different from CDS PYQs?" : "Is this the CAPF AC Paper I question archive?"}</summary>
          <p className="mt-2 text-sm text-slate-600">
            {coverage.slug === "cds"
              ? "Both terms refer to previous year questions. Browse the same canonical CDS PYQ archive here by year or topic; there is no separate question inventory for the singular spelling."
              : "Yes. CAPF PYQ, CAPF PYQs and CAPF AC previous year questions refer here to the same Paper I objective question archive. Paper II essay and argument topics are listed separately on the CAPF AC Paper II page and are not part of these question counts."}
          </p>
        </details>
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-semibold">Can I browse before signing in?</summary>
          <p className="dp-description mt-2 text-sm text-slate-600">Yes. Year and subject archives are public. Practice links take you into the application, which may ask you to sign in before continuing.</p>
        </details>
      </section>

      <PyqEvidenceMatrix coverage={coverage} years={eligibleYears} />

      {/* Practice CTA */}
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
            Turn your {label} revision into practice
          </h3>
          <p className="dp-description text-sm text-slate-600 mt-1">
            Choose your exam and subject filters, then start a focused session. Sign in when prompted to continue.
          </p>
        </div>
        <Link
          href={practiceHref}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition active:scale-95 shrink-0"
        >
          Start Practice Drill
        </Link>
      </div>
    </div>
  );
}

