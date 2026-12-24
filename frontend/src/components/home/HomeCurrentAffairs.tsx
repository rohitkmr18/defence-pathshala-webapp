import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { BAND, BTN_BLUE, Heading, LINK, WRAP } from "./landing/ui";

const smallLink = "group relative flex min-w-0 flex-col justify-end rounded-[1.75rem] bg-field p-6 ring-1 ring-ink/5 transition-colors hover:bg-slate-100 sm:p-8";

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 4);
  const priorities = edition?.stories.slice(0, 2) ?? [];
  return (
    <section aria-labelledby="home-current-affairs" className={`bg-white text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="home-current-affairs" className="max-w-[14em]">Current affairs, picked for your exam.</Heading>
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
              { title: "Daily CA Quiz", copy: "Turn headlines into exam questions.", href: quizHref },
              { title: "Monthly CA Capsule", copy: "Revisit the month without rereading every daily brief.", href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined },
            ].map(({title,copy,href})=>{
              const body=<><h3 className="pr-10 text-[1.6rem] font-semibold leading-tight tracking-[-0.035em]">{title}</h3><p className="mt-1 text-[17px] leading-relaxed text-ink/80">{copy}</p>{href && <ArrowUpRight className="absolute right-6 top-6 size-6 sm:right-8 sm:top-8" aria-hidden />}{!href && <p className="mt-2 text-sm text-ink/75">Check back for a published edition.</p>}</>;
              return href ? <Link key={title} href={href} className={smallLink}>{body}</Link> : <div key={title} className={smallLink}>{body}</div>;
            })}
          </div>
        </div>
        <div aria-labelledby="home-free-library" className="dp-studio relative mt-14 grid overflow-hidden rounded-[1.75rem] text-white sm:mt-20 lg:grid-cols-[1fr_1.25fr] lg:items-center">
          <div className="p-6 pb-0 sm:p-10 lg:pb-10">
            <h3 id="home-free-library" className="text-[2rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[3.2rem]">Free eBook library</h3>
            <p className="mt-3 max-w-[24rem] text-[17px] leading-relaxed text-slate-300">Exam-focused books with practice MCQs and instant scorecards.</p>
            <Link href="/library" className={`${LINK} mt-4 text-[17px] text-brass-soft`}>Browse library</Link>
          </div>
          <div data-ebook-cover-stack className="flex h-60 items-start justify-center pt-8 sm:h-80 sm:pt-10" aria-hidden="true">
            {covers.map((book, index) => (
              // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
              <img key={book.slug} src={libraryPageSrc(book.slug, 1)} alt="" width={240} height={340} loading="lazy" draggable={false}
                className="-mx-3 h-auto w-32 rounded-md object-cover shadow-[0_24px_40px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/15 sm:-mx-4 sm:w-52" style={{ transform: `translateY(${[26, 6, 0, 20][index]}px) rotate(${[-9, -3, 3, 9][index]}deg)`, zIndex: [1, 2, 3, 2][index] }} />
            ))}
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
