import Link from "@/components/common/AppLink";
import { ArrowUpRight, BookOpen, CalendarDays, ListChecks, Newspaper } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { Accent, Badge, BAND, BTN_BRASS, CARD, Eyebrow, Heading, MONO, RING, WRAP } from "./landing/ui";

const TILE = `${CARD} group relative flex min-h-40 flex-col p-4 sm:p-5 transition-colors hover:border-slate-400 ${RING}`;

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 3);
  const priorities = edition?.stories.slice(0, 3) ?? [];
  return (
    <section id="daily" aria-labelledby="home-current-affairs" className={`scroll-mt-14 sm:scroll-mt-16 bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Eyebrow>The daily briefing</Eyebrow>
        <Heading id="home-current-affairs" className="max-w-3xl">Today’s news, <Accent>turned into exam questions.</Accent></Heading>
        <div className="mt-7 grid gap-3 sm:gap-4 lg:mt-10 lg:grid-cols-12">
          <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-lg sm:p-8 lg:col-span-7">
            <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
            <p className={`${MONO} inline-flex items-center gap-2 text-[11px] tracking-[0.18em] text-brass-soft`}><Newspaper className="size-4" aria-hidden />{edition ? "Latest edition" : "Daily edition"}</p>
            {/* An edition's title only repeats its name and date, so the card shows the date itself. */}
            <h3 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{edition?.formattedDate ?? "Daily Current Affairs"}</h3>
            <p className="mt-1.5 text-[15px] text-slate-300">{edition ? (edition.storyCount ? `${edition.storyCount} stories with exam context` : "") : "Curated news, with the exam context that makes it worth reading."}</p>
            {priorities.length > 0 && <ol aria-label="Inside the edition" className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {priorities.map((story, i) => <li key={story.id} className="grid grid-cols-[2rem_1fr] gap-2 py-3.5">
                <span aria-hidden className="mt-0.5 font-mono text-xs font-bold text-brass-soft">0{i + 1}</span>
                <div><p className="text-xs font-semibold text-slate-300">{story.subject || story.category}</p><p className="mt-0.5 text-pretty font-bold leading-snug">{story.headline}</p></div>
              </li>)}
            </ol>}
            <Link href={edition ? `/current-affairs/${edition.date}` : "/current-affairs"} className={`${BTN_BRASS} mt-6 max-sm:w-full`}>{edition ? "Read the latest brief" : "Explore current affairs"}<ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
            {[
              { title: "Daily CA Quiz", copy: "Check what stayed with you.", href: quizHref, Icon: ListChecks },
              { title: "Monthly CA Capsule", copy: `The whole month, ready to revise.${capsule?.unlock ? ` The first ${capsule.unlock.freePages} pages are free.` : ""}`, href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined, Icon: CalendarDays },
            ].map(({ title, copy, href, Icon }) => {
              const body = <><Badge className="size-10"><Icon className="size-5" /></Badge><h3 className="mt-4 text-lg font-extrabold leading-tight">{title}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-600">{copy}</p>{href ? <ArrowUpRight className="absolute right-4 top-4 size-4 text-slate-500 group-hover:text-ink" aria-hidden /> : <p className="mt-2 text-xs font-semibold text-slate-600">Check back for a published edition.</p>}</>;
              return href ? <Link key={title} href={href} className={TILE}>{body}</Link> : <div key={title} className={TILE}>{body}</div>;
            })}
            <Link href="/library" aria-label="Browse the free eBook library" className={`${TILE} justify-center overflow-hidden col-span-2`}>
              <span className="block max-w-[52%]"><Badge className="size-10"><BookOpen className="size-5" /></Badge><span className="mt-4 block text-lg font-extrabold leading-tight">Free eBook library</span><span className="mt-1.5 block text-sm leading-relaxed text-slate-600">With MCQs and scorecards.</span></span>
              <span data-ebook-cover-stack aria-hidden className="absolute -bottom-6 right-1 top-6 flex w-[46%] justify-end pr-2">
                {covers.map((book, index) => (
                  // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                  <img key={book.slug} src={libraryPageSrc(book.slug, 1)} alt="" width={120} height={170} loading="lazy" draggable={false}
                    className="-ml-12 h-fit w-[5.8rem] rounded shadow-[0_14px_24px_-10px_rgb(10_22_40/0.6)] first:ml-0" style={{ rotate: `${[-7, 0, 7][index]}deg`, marginTop: [12, 3, 0][index] }} />
                ))}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
export default async function HomeCurrentAffairs() {
  const posts = await getDailyCurrentAffairsList().catch(() => []);
  const edition = posts[0];
  const quiz = posts.find(post=>post.quizCount>0);
  return <CurrentAffairsEntries edition={edition} quizHref={quiz ? `/current-affairs/${quiz.date}#quiz` : undefined} />;
}
