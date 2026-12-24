import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { BAND, BTN_BLUE, Heading, WRAP } from "./landing/ui";

const smallLink = "group relative flex min-w-0 flex-col justify-end rounded-[1.75rem] bg-field p-6 ring-1 ring-ink/5 transition-colors hover:bg-slate-100 sm:p-8";

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 3);
  const priorities = edition?.stories.slice(0, 2) ?? [];
  return (
    <section aria-labelledby="home-current-affairs" className={`bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="home-current-affairs" className="max-w-[14em]">Today’s news, turned into exam questions.</Heading>
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
          <div className="min-w-0">
            <h3 className="text-balance font-semibold tracking-[-0.035em] text-[1.6rem] leading-tight sm:text-[2rem]">{edition?.title || "Daily Current Affairs"}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-ink/80">{edition?.storyCount ? `${edition.storyCount} stories with exam context` : "Curated news, with the exam context that makes it worth reading."}</p>
            {priorities.length > 0 && <ol aria-label="Inside the edition" className="mt-6 divide-y divide-ink/20 border-y border-ink/20">
              {priorities.map((story,index)=><li key={story.id} className="grid grid-cols-[2.4rem_1fr] gap-2 py-5">
                <span aria-hidden className="font-[680] tracking-[-0.03em] text-2xl leading-none">{index+1}</span>
                <div>{(story.subject || story.category) && <p className="text-sm text-ink/75">{story.subject || story.category}</p>}<p className="mt-1 text-xl font-medium leading-snug">{story.headline}</p></div>
              </li>)}
            </ol>}
            <Link href={edition ? `/current-affairs/${edition.date}` : "/current-affairs"} className={`${BTN_BLUE} mt-7 w-full sm:w-auto`}>{edition ? "Read the latest brief" : "Explore current affairs"}</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {[
              { title: "Daily CA Quiz", copy: "Check what stayed with you.", href: quizHref },
              { title: "Monthly CA Capsule", copy: `The whole month, ready to revise.${capsule?.unlock ? ` The first ${capsule.unlock.freePages} pages are free.` : ""}`, href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined },
            ].map(({title,copy,href})=>{
              const body=<><h3 className="pr-10 text-[1.6rem] font-semibold leading-tight tracking-[-0.035em]">{title}</h3><p className="mt-1 text-[17px] leading-relaxed text-ink/80">{copy}</p>{href && <ArrowUpRight className="absolute right-6 top-6 size-6 sm:right-8 sm:top-8" aria-hidden />}{!href && <p className="mt-2 text-sm text-ink/75">Check back for a published edition.</p>}</>;
              return href ? <Link key={title} href={href} className={smallLink}>{body}</Link> : <div key={title} className={smallLink}>{body}</div>;
            })}
            <Link href="/library" aria-label="Browse the free eBook library" className="dp-studio group relative flex min-h-40 items-center overflow-hidden rounded-[1.75rem] text-white sm:col-span-2 lg:col-span-1">
              <span className="relative z-10 block w-[52%] p-6 sm:p-8"><span className="block text-[1.6rem] font-semibold leading-tight tracking-[-0.035em]">Free eBook library</span><span className="mt-1 block text-[17px] leading-snug text-slate-300">With MCQs and scorecards.</span></span>
              <span data-ebook-cover-stack aria-hidden className="absolute -bottom-6 right-3 top-6 flex w-[42%] justify-center sm:w-[46%] sm:right-8">
                {covers.map((book, index) => (
                  // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                  <img key={book.slug} src={libraryPageSrc(book.slug, 1)} alt="" width={120} height={170} loading="lazy" draggable={false}
                    className="-ml-12 h-fit w-[5.2rem] rounded-md shadow-[0_18px_30px_-10px_rgb(0_0_0/0.8)] ring-1 ring-white/15 first:ml-0 sm:w-28" style={{ transform: `translateY(${[18, 6, 0][index]}px) rotate(${[-8, 0, 8][index]}deg)` }} />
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
