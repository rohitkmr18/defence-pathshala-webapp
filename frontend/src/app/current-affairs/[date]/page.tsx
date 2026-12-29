import { articleSchema, serializeJsonLd } from "@/lib/seo-schema";
import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { getAdjacentDays, getCurrentAffairsByDate } from "@/lib/current-affairs";
import EditorialMarkdown from "@/components/current-affairs/EditorialMarkdown";
import { storyDisplayMarkdown } from "@/lib/current-affairs/story-display";
import CurrentAffairsQuiz from "@/components/current-affairs/CurrentAffairsQuiz";
import DpScoreBadge from "@/components/current-affairs/DpScoreBadge";
import CurrentAffairsEditionTracker from "@/components/current-affairs/CurrentAffairsEditionTracker";
import { pageMetadata } from "@/lib/seo-metadata";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }): Promise<Metadata> {
  const { date } = await params;
  const post = await getCurrentAffairsByDate(date);
  if (!post) return {};

  return pageMetadata({
    title: post.title,
    description: post.summary || `Exam-focused current affairs for ${post.formattedDate} with structured key facts and daily MCQs.`,
    path: `/current-affairs/${date}`,
    type: "article",
  });
}

export default async function CurrentAffairsDayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const post = await getCurrentAffairsByDate(date);
  if (!post) notFound();

  const { prevDate, nextDate } = await getAdjacentDays(date);
  const questions = post.stories.flatMap((story) => story.mcqs).slice(0, 5);
  const revisionTakeaways = post.stories.slice(0, 5).map((story) => {
    const points = [
      ...story.keyFacts.slice(0, 3),
      story.examRelevance ? `Exam angle: ${story.examRelevance}` : null,
    ].filter((item): item is string => Boolean(item));

    return {
      title: story.headline,
      subject: story.subject,
      points: points.length > 0 ? points : [story.summary || "Revise the key development and its static linkage."],
    };
  });

  return (
    <main className="min-h-screen bg-field">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema({
        path: `/current-affairs/${post.date}`, headline: post.title, description: post.summary,
        citations: post.stories.flatMap((story) => story.sourceUrl ? [story.sourceUrl] : []),
      })) }} />
      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <CurrentAffairsEditionTracker date={post.date} storyCount={post.storyCount} quizCount={questions.length} />
        <Link href="/current-affairs" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" /> All Current Affairs
        </Link>

        <header className="relative isolate mt-6 overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-slate-900/10 sm:p-8">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{`// Daily edition · ${post.formattedDate}`}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">{`Daily Current Affairs — ${post.formattedDate}`}</h1>
          {post.summary && <p className="dp-description mt-3 max-w-2xl text-sm leading-6 text-slate-300">{post.summary}</p>}
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-300">
            <span>{post.storyCount} exam-worthy stories</span>
            <span>•</span>
            <span>{questions.length} daily MCQs</span>
          </div>
          {questions.length > 0 && (
            <a href="#quiz" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 px-4 text-sm font-bold text-white hover:bg-white/10">
              Jump to the Current Affairs quiz <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </header>

        <div className="mt-8 space-y-5">
          {post.stories.map((story) => (
            <details open={!!story.editorialMarkdown} key={story.id} className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm open:shadow-md sm:p-6">
              <summary className="cursor-pointer list-none">
                <div className="flex items-center justify-between gap-3">
                  {story.subject ? (
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">{story.subject}</span>
                  ) : <span />}
                  <DpScoreBadge score={story.dpScore ?? null} />
                </div>
                <h2 className="mt-4 text-xl font-black leading-snug text-slate-950">{story.storyNumber}. {story.headline}</h2>
                {!story.editorialMarkdown && story.summary && <p className="dp-description mt-2 text-sm leading-6 text-slate-600">{story.summary}</p>}
                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 group-open:hidden">
                    Read more <ChevronDown className="h-3.5 w-3.5" />
                  </span>
                  <span className="hidden items-center gap-1 text-[11px] font-bold text-slate-500 group-open:inline-flex">
                    Read less <ChevronUp className="h-3.5 w-3.5" />
                  </span>
                </div>
              </summary>

              <div className="mt-4 space-y-5 border-t border-slate-100 pt-5 text-sm leading-6 text-slate-700">
                {story.editorialMarkdown && <EditorialMarkdown source={storyDisplayMarkdown(story.editorialMarkdown, story.linkedPyqIds)} />}
                {!story.editorialMarkdown && story.whatHappened && <section><h3 className="font-black text-slate-950">What happened?</h3><p className="dp-description mt-1">{story.whatHappened}</p></section>}
                {!story.editorialMarkdown && story.keyFacts.length > 0 && <section><h3 className="font-black text-slate-950">Key exam facts</h3><ul className="mt-2 space-y-2">{story.keyFacts.map((fact) => <li key={fact} className="flex gap-2"><span className="text-blue-600">•</span><span>{fact}</span></li>)}</ul></section>}
                {!story.editorialMarkdown && story.conceptualLinkage && <section className="rounded-2xl bg-blue-50 p-4"><h3 className="font-black text-blue-950">Conceptual linkage</h3><p className="dp-description mt-1 text-blue-900">{story.conceptualLinkage}</p></section>}
                {!story.editorialMarkdown && story.whyItMatters && <section><h3 className="font-black text-slate-950">Why it matters</h3><p className="dp-description mt-1">{story.whyItMatters}</p></section>}
                {!story.editorialMarkdown && story.examRelevance && <section><h3 className="font-black text-slate-950">Exam angle</h3><p className="dp-description mt-1">{story.examRelevance}</p></section>}
                {!story.editorialMarkdown && story.staticLink && <section><h3 className="font-black text-slate-950">Static link</h3><p className="dp-description mt-1">{story.staticLink}</p></section>}
                {!story.editorialMarkdown && story.futureAngle && <section><h3 className="font-black text-slate-950">Future question angles</h3><p>{story.futureAngle}</p></section>}
                
                {story.linkedPyqIds.length > 0 && <section aria-label="Linked previous year questions" className="border-t border-slate-200 pt-5"><h3 className="font-black text-slate-950">Put this story into practice</h3><p className="mt-1 text-slate-500">Attempt the linked previous year questions.</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{story.linkedPyqIds.map(id => <Link key={id} href={`/pyq/${encodeURIComponent(id)}?edition=${post.date}`} className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 font-bold text-blue-900 hover:border-blue-300 focus-visible:outline-2 focus-visible:outline-blue-600"><span className="break-all">{id}<span className="mt-1 block text-xs font-medium text-blue-700">Attempt this PYQ</span></span><ArrowRight className="h-5 w-5 shrink-0" /></Link>)}</div></section>}
                {story.sourceDate && story.editorialMarkdown && <p className="text-xs text-slate-500">Source date: {story.sourceDate}</p>}
                {story.sourceUrl && <a href={story.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline">{story.sourceName || "Primary source"} <ExternalLink className="h-3.5 w-3.5" /></a>}
              </div>
            </details>
          ))}
        </div>

        {questions.length > 0 && (
          <section id="quiz" className="mt-10 scroll-mt-24">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h2 className="text-2xl font-black text-slate-950">Test today’s Current Affairs</h2>
            </div>
            <CurrentAffairsQuiz
              questions={questions}
              editionDate={post.date}
              revisionTakeaways={revisionTakeaways}
            />
          </section>
        )}

        <nav className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6">
          {prevDate ? <Link href={`/current-affairs/${prevDate}`} className="inline-flex items-center gap-2 text-sm font-bold text-slate-700"><ArrowLeft className="h-4 w-4" />Previous</Link> : <span />}
          {nextDate ? <Link href={`/current-affairs/${nextDate}`} className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">Next<ArrowRight className="h-4 w-4" /></Link> : <span />}
        </nav>
      </article>
    </main>
  );
}
