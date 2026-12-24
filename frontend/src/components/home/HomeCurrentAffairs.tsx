import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { BAND, BTN_INK, Heading, LINK, WRAP } from "./landing/ui";

const smallLink = "group relative flex min-w-0 flex-col border-t border-ink/30 py-5";

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 4);
  const priorities = edition?.stories.slice(0, 2) ?? [];
  return (
    <section aria-labelledby="home-current-affairs" className={`bg-field text-ink ${BAND}`}>
      <div className={WRAP}>
        <Heading id="home-current-affairs" accent="actually matter." className="max-w-[14em]">Current affairs that</Heading>
        <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
          <div className="min-w-0">
            <h3 className="text-balance font-black tracking-[-0.03em] text-[1.6rem] leading-tight sm:text-[2rem]">{edition?.title || "Daily Current Affairs"}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-ink/80">{edition?.storyCount ? `${edition.storyCount} stories with exam context` : "Curated news, with the exam context that makes it worth reading."}</p>
            {priorities.length > 0 && <ol aria-label="Inside the edition" className="mt-6 divide-y divide-ink/30 border-y border-ink/30">
              {priorities.map((story,index)=><li key={story.id} className="grid grid-cols-[2.4rem_1fr] gap-2 py-5">
                <span aria-hidden className="font-black tracking-[-0.03em] text-2xl leading-none">{index+1}</span>
                <div>{(story.subject || story.category) && <p className="text-sm text-ink/75">{story.subject || story.category}</p>}<p className="mt-1 text-xl font-medium leading-snug">{story.headline}</p></div>
              </li>)}
            </ol>}
            <Link href={edition ? `/current-affairs/${edition.date}` : "/current-affairs"} className={`${BTN_INK} mt-7 w-full sm:w-auto`}>{edition ? "Read the latest brief" : "Explore current affairs"}</Link>
          </div>
          <div className="grid content-start">
            {[
              { title: "Daily CA Quiz", copy: "Turn headlines into exam questions.", href: quizHref },
              { title: "Monthly CA Capsule", copy: "Revisit the month without rereading every daily brief.", href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined },
            ].map(({title,copy,href})=>{
              const body=<><h3 className="pr-8 text-xl font-semibold underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-current">{title}</h3><p className="mt-1 text-[17px] leading-relaxed text-ink/80">{copy}</p>{href && <ArrowUpRight className="absolute right-0 top-6 size-5" aria-hidden />}{!href && <p className="mt-2 text-sm text-ink/75">Check back for a published edition.</p>}</>;
              return href ? <Link key={title} href={href} className={smallLink}>{body}</Link> : <div key={title} className={smallLink}>{body}</div>;
            })}
            <div aria-labelledby="home-free-library" className="relative isolate border-y border-ink/30 py-5">
              <div className="grid gap-3 min-[370px]:grid-cols-[1fr_7.5rem] min-[370px]:items-center sm:grid-cols-[1fr_9rem]">
                <div className="min-w-0">
                  <h3 id="home-free-library" className="text-xl font-semibold">Free eBook Library</h3>
                  <p className="mt-1 text-[17px] leading-relaxed text-ink/80">Exam-focused books with practice MCQs and instant scorecards.</p>
                  <Link href="/library" className={`${LINK} mt-1`}>Browse library</Link>
                </div>
                <div data-ebook-cover-stack className="relative mx-auto h-36 w-28 shrink-0 sm:h-40 sm:w-32" aria-hidden="true">
                  {covers.map((book,index) => {
                    const order = covers.length - 1 - index;
                    const styles = [{x:0,y:3,r:4},{x:-19,y:5,r:-13},{x:19,y:4,r:13},{x:-26,y:0,r:-22}][order] ?? {x:0,y:0,r:0};
                    return (
                      // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                      <img key={book.slug} src={libraryPageSrc(book.slug,1)} alt="" width={100} height={142} loading="lazy" draggable={false}
                        className="absolute left-1/2 top-1/2 h-24 w-[4.25rem] rounded-[2px] object-cover shadow-lg sm:h-[6.75rem] sm:w-[4.75rem]"
                        style={{transform:`translate(-50%, -50%) translate(${styles.x}px,${styles.y}px) rotate(${styles.r}deg)`,zIndex:index+1}} />
                    );
                  })}
                </div>
              </div>
            </div>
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
