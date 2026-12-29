import Link from "@/components/common/AppLink";
import ContentHero from "@/components/content/ContentHero";
import { ArrowRight, CalendarDays, FileText, ListChecks } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { indiaToday, relativeDayLabel, summariseMonths, weekdayName } from "@/lib/current-affairs-calendar";
import CurrentAffairsCalendar from "@/components/current-affairs/CurrentAffairsCalendar";
import MonthlyCapsuleCard from "@/components/current-affairs/MonthlyCapsuleCard";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import PublicExploreLinks from "@/components/public/PublicExploreLinks";

export const revalidate = 300;

const PINNED_EDITIONS = 3;

function EditionCard({ post, label, primary }: { post: CurrentAffairsPost; label: string; primary: boolean }) {
  const headlines = post.stories.slice(0, primary ? 5 : 3).map((s) => s.headline).filter(Boolean);

  return (
    <article className={`flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${primary ? "lg:col-span-2" : ""}`}>
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${primary ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700"}`}>
          {label}
        </span>
        <time dateTime={post.date} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          {post.formattedDate}
        </time>
      </div>

      {primary && <h3 className="text-xl font-black text-slate-950">Latest daily Current Affairs: {post.formattedDate}</h3>}

      {headlines.length > 0 ? (
        <ul className="space-y-2.5">
          {headlines.map((headline) => (
            <li key={headline} className="flex gap-2.5 text-sm font-semibold leading-6 text-slate-900">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
              <span>{headline}</span>
            </li>
          ))}
        </ul>
      ) : (
        post.summary && <p className="line-clamp-3 text-sm leading-6 text-slate-600">{post.summary}</p>
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
        <span>{post.storyCount} stories</span>
        <span className="inline-flex items-center gap-1"><ListChecks className="h-3.5 w-3.5" aria-hidden="true" />{post.quizCount} MCQs</span>
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
      <Link
        href={`/current-affairs/${post.date}`}
        className={`mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
          primary
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "border border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:text-blue-700"
        }`}
      >
        {primary ? "Read the latest edition" : "Read edition & quiz"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      {primary && post.quizCount > 0 && (
        <Link href={`/current-affairs/${post.date}#quiz`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-blue-200 px-4 text-sm font-bold text-blue-700 hover:bg-blue-50">
          <ListChecks className="h-4 w-4" aria-hidden="true" /> Take the Current Affairs quiz
        </Link>
      )}
      </div>
    </article>
  );
}

export default async function CurrentAffairsPage() {
  const posts = await getDailyCurrentAffairsList();
  const today = indiaToday();
  const pinned = posts.slice(0, PINNED_EDITIONS);
  const months = summariseMonths(posts.map((p) => p.date));
  const capsule = latestMonthlyCapsule();
  const calendarEditions = posts.map((p) => ({ date: p.date, storyCount: p.storyCount, quizCount: p.quizCount }));

  return (
    <main className="min-h-screen bg-field">
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="mb-6">
          <ContentHero
            eyebrow="Current Affairs"
            title="Daily Current Affairs for Defence Exams"
            lede="Revise news for CDS, CAPF, AFCAT and NDA with exam-focused explanations, links to relevant previous-year questions and a daily Current Affairs quiz."
          />
        </div>

        {posts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <FileText className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">No edition published yet</h2>
            <p className="dp-description mt-2 text-sm text-slate-500">The next structured Current Affairs edition will appear here automatically.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <section aria-labelledby="ca-latest">
              <h2 id="ca-latest" className="sr-only">Latest editions</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {pinned.map((post, i) => (
                  <EditionCard
                    key={post.id}
                    post={post}
                    primary={i === 0}
                    label={relativeDayLabel(post.date, today) ?? weekdayName(post.date) ?? (i === 0 ? "Latest" : "Earlier")}
                  />
                ))}
              </div>
            </section>

            {capsule && <MonthlyCapsuleCard capsule={capsule} />}

            <CurrentAffairsCalendar editions={calendarEditions} />

            {months.length > 0 && (
              <nav aria-labelledby="ca-archive" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h2 id="ca-archive" className="text-base font-bold text-slate-950">Monthly archive</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {months.map((m) => (
                    <li key={m.month}>
                      <Link
                        href={`/current-affairs/month/${m.month}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        {m.label}
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{m.editionCount}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        )}
      </section>
      <section aria-labelledby="ca-study-method" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
          <h2 id="ca-study-method" className="text-xl font-bold text-slate-950">
            How to revise daily current affairs for defence exams
          </h2>
          <p className="dp-description mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            Start with a dated edition and identify what happened, why the development matters,
            and which static concepts it connects to. Then attempt the edition&apos;s MCQs.
            Use the monthly archive to revisit earlier dates instead of relying on a single day&apos;s reading.
          </p>
          <p className="dp-description mt-3 max-w-3xl text-sm leading-6 text-slate-600">
            These editions are designed for CDS, CAPF AC, AFCAT and NDA preparation.
            They are a revision aid, not a substitute for the official examination syllabus or source documents.
          </p>
        </div>
      </section>
      <PublicExploreLinks className="border-t border-slate-200" />
    </main>
  );
}
