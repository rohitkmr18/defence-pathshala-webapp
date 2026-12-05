import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, ListChecks, Newspaper } from "lucide-react";
import { getDailyCurrentAffairsList } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { Eyebrow } from "./landing/motion";

/** "Daily arsenal": free current affairs and the eBook library, in one compact band. */
export function CurrentAffairsEntries({ quizHref }: { quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 3);
  const entries = [
    { title: "Daily Current Affairs", text: "Exam-focused news and analysis.", href: "/current-affairs", icon: Newspaper },
    { title: "Daily CA Quiz", text: "Test what you learned with MCQs.", href: quizHref, icon: ListChecks },
    { title: "Monthly CA Capsule", text: "Structured revision, one month at a time.", href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined, icon: CalendarDays },
  ];
  return (
    <section aria-labelledby="home-current-affairs" className="border-y border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Eyebrow>Daily arsenal · Free</Eyebrow>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="home-current-affairs" className="text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">Current Affairs That Actually Matter.</h2>
            <p className="mt-3 text-base text-slate-600">Read. Revise. Test yourself. Stay exam-ready.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {entries.map((entry) => {
                const Icon = entry.icon;
                const content = (
                  <>
                    <Icon className="h-5 w-5 text-blue-600" aria-hidden />
                    <h3 className="mt-3 font-bold text-ink">{entry.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{entry.text}</p>
                    {!entry.href && <p className="mt-1 text-xs text-slate-500">Check back for availability.</p>}
                    {entry.href && <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-slate-300 transition group-hover:text-blue-600" aria-hidden />}
                  </>
                );
                const className = "group relative block h-full rounded-2xl border border-slate-200 bg-field p-5 transition";
                return entry.href
                  ? <Link key={entry.title} href={entry.href} className={`${className} hover:-translate-y-0.5 hover:border-blue-300 hover:bg-white hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600`}>{content}</Link>
                  : <div key={entry.title} aria-disabled="true" className={className}>{content}</div>;
              })}
            </div>
          </div>

          <div aria-labelledby="home-free-library" className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white">
            <div aria-hidden className="dp-blueprint absolute inset-0 opacity-60" />
            <div className="relative flex h-full items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brass-soft"><BookOpen className="h-3.5 w-3.5" aria-hidden />Free library</p>
                <h3 id="home-free-library" className="mt-2 text-2xl font-black tracking-tight">Free eBook Library</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{LIBRARY_BOOKS.length} exam-focused revision eBooks with interactive MCQs and instant scorecards. No sign-in needed.</p>
                <Link href="/library" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-slate-100">Browse Free Library <ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
              </div>
              <div className="relative hidden h-40 w-28 shrink-0 min-[420px]:block" aria-hidden="true">
                {covers.map((book, index) => (
                  // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                  <img key={book.slug} src={libraryPageSrc(book.slug, 1)} alt="" width={100} height={142} loading="lazy" draggable={false}
                    className="absolute left-1/2 top-1/2 h-32 w-24 rounded-md border border-white/20 object-cover shadow-xl"
                    style={{ transform: `translate(-50%, -50%) translateX(${(index - 1) * 12}px) rotate(${(index - 1) * 9}deg)`, zIndex: 3 - Math.abs(index - 1) }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function HomeCurrentAffairs() {
  // Read only published canonical editions. Never invent a date or quiz route.
  const posts = await getDailyCurrentAffairsList().catch(() => []);
  const quizEdition = posts.find(post => post.quizCount > 0);
  return <CurrentAffairsEntries quizHref={quizEdition ? `/current-affairs/${quizEdition.date}#quiz` : undefined} />;
}
