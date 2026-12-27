import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { BAND, BTN_BLUE, Heading, WRAP } from "./landing/ui";

/** An edition's title only repeats its name and date, so the section shows the date itself. */
const dateParts = (iso: string) => { const d = new Date(`${iso}T00:00:00Z`); const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...o, timeZone: "UTC" }); return { day: f({ day: "numeric" }), month: f({ month: "long" }), weekday: f({ weekday: "long" }) }; };

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 3);
  const priorities = edition?.stories.slice(0, 3) ?? [];
  const date = edition && dateParts(edition.date);
  return (
    <section aria-labelledby="home-current-affairs" className={`bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="home-current-affairs" className="max-w-[11em]">Today’s news, turned into exam questions.</Heading>
        <div className="mt-10 grid gap-x-14 gap-y-8 border-t border-ink pt-6 lg:mt-16 lg:grid-cols-[15rem_1fr] lg:pt-8">
          <div className="max-lg:flex max-lg:items-end max-lg:gap-4">
            {date ? <>
              <p className="-ml-[0.04em] text-[6rem] font-[560] leading-[0.8] tracking-[-0.07em] sm:text-[8rem] lg:text-[10.5rem]">{date.day}</p>
              <div><h3 className="text-2xl font-[560] leading-tight tracking-[-0.03em] lg:mt-7 lg:text-[2rem]">{date.month}</h3><p className="mt-1 text-[17px] text-ink/75">{date.weekday}{edition.storyCount ? `, ${edition.storyCount} stories` : ""}</p></div>
            </> : <h3 className="text-[2rem] font-[560] leading-tight tracking-[-0.035em]">Daily Current Affairs</h3>}
          </div>
          <div className="min-w-0">
            {priorities.length > 0 ? <ol aria-label="Inside the edition" className="-mt-2 divide-y divide-ink/15">
              {priorities.map((story) => <li key={story.id} className="grid gap-x-8 gap-y-1 py-4 first:pt-0 max-lg:[&:nth-child(3)]:hidden lg:py-5 lg:grid-cols-[12rem_1fr] lg:first:pt-2">
                <p className="text-[15px] leading-snug text-ink/75 lg:pt-1.5 lg:text-[17px]">{story.subject || story.category}</p><p className="text-balance text-[1.35rem] font-[560] leading-snug tracking-[-0.025em] sm:text-[1.7rem] sm:leading-[1.25]">{story.headline}</p>
              </li>)}
            </ol> : <p className="max-w-[34rem] text-xl leading-relaxed text-ink/80">Curated news, with the exam context that makes it worth reading.</p>}
            <Link href={edition ? `/current-affairs/${edition.date}` : "/current-affairs"} className={`${BTN_BLUE} mt-6 w-full sm:w-auto`}>{edition ? "Read the latest brief" : "Explore current affairs"}</Link>
          </div>
        </div>
        <div className="mt-12 grid gap-x-8 border-t border-ink/20 lg:mt-20 lg:grid-cols-3 lg:border-t-0">
          {[
            { title: "Daily CA Quiz", copy: "Check what stayed with you.", href: quizHref },
            { title: "Monthly CA Capsule", copy: `The whole month, ready to revise.${capsule?.unlock ? ` The first ${capsule.unlock.freePages} pages are free.` : ""}`, href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined },
          ].map(({ title, copy, href }) => {
            const row = "group relative block border-ink/20 py-6 max-lg:border-b lg:border-t";
            const body = <><h3 className="pr-10 text-[1.5rem] font-[560] leading-tight tracking-[-0.035em] group-[a]:group-hover:text-blue-700">{title}</h3><p className="mt-1.5 max-w-[22rem] pr-6 text-[17px] leading-relaxed text-ink/80">{copy}</p>{href ? <ArrowUpRight className="absolute right-0 top-6 size-6" aria-hidden /> : <p className="mt-2 text-sm text-ink/75">Check back for a published edition.</p>}</>;
            return href ? <Link key={title} href={href} className={row}>{body}</Link> : <div key={title} className={row}>{body}</div>;
          })}
          <Link href="/library" aria-label="Browse the free eBook library" className="group relative block overflow-hidden border-ink/20 py-6 lg:border-t">
            <span className="block max-w-[46%]"><span className="block text-[1.5rem] font-[560] leading-tight tracking-[-0.035em] group-hover:text-blue-700">Free eBook library</span><span className="mt-1.5 block text-[17px] leading-relaxed text-ink/80">With MCQs and scorecards.</span></span>
            <span data-ebook-cover-stack aria-hidden className="absolute -bottom-10 right-0 top-6 flex w-[46%] justify-end pr-2">
              {covers.map((book, index) => (
                // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                <img key={book.slug} src={libraryPageSrc(book.slug, 1)} alt="" width={120} height={170} loading="lazy" draggable={false}
                  className="-ml-12 h-fit w-[5.4rem] rounded shadow-[0_14px_24px_-10px_rgb(10_22_40/0.6)] transition-transform duration-500 first:ml-0 group-hover:-translate-y-1" style={{ rotate: `${[-7, 0, 7][index]}deg`, marginTop: [12, 3, 0][index] }} />
              ))}
            </span>
          </Link>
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
