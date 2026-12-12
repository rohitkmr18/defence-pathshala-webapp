import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, ListChecks, Newspaper } from "lucide-react";
import { getDailyCurrentAffairsList, type CurrentAffairsPost } from "@/lib/current-affairs";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { LIBRARY_BOOKS, libraryPageSrc } from "@/lib/library/books";
import { Eyebrow } from "./landing/motion";

const smallLink = "group relative flex min-h-44 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-700 hover:border-slate-400 motion-safe:transition-colors";

export function CurrentAffairsEntries({ edition, quizHref }: { edition?: CurrentAffairsPost; quizHref?: string }) {
  const capsule = latestMonthlyCapsule();
  const covers = LIBRARY_BOOKS.slice(0, 4);
  const priorities = edition?.stories.slice(0, 2) ?? [];
  return (
    <section aria-labelledby="home-current-affairs" className="border-y border-slate-200 bg-field py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Eyebrow>The daily briefing</Eyebrow>
        <h2 id="home-current-affairs" className="mt-3 max-w-2xl text-3xl font-black leading-tight tracking-tight text-ink sm:text-5xl">Current Affairs That Actually Matter.</h2>
        <p className="dp-description mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">Read the stories worth knowing, check what stuck, and come back to them at revision time.</p>
        <div className="mt-7 grid gap-4 lg:grid-cols-12">
          <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-lg sm:p-8 lg:col-span-7">
            <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
            <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-brass-soft"><Newspaper className="size-4" aria-hidden />{edition ? `Latest edition · ${edition.formattedDate}` : "Daily edition"}</p>
            <h3 className="mt-3 text-2xl font-black leading-tight tracking-tight sm:text-3xl">{edition?.title || "Daily Current Affairs"}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{edition?.storyCount ? `${edition.storyCount} stories with exam context` : "Curated news, with the exam context that makes it worth reading."}</p>
            {priorities.length > 0 && <ol aria-label="Inside the edition" className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {priorities.map((story,index)=><li key={story.id} className="grid grid-cols-[2rem_1fr] gap-2 py-3">
                <span aria-hidden className="mt-0.5 font-mono text-xs font-bold text-brass-soft">0{index+1}</span>
                <div>{(story.subject || story.category) && <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{story.subject || story.category}</p>}<p className="dp-description mt-0.5 text-sm font-semibold leading-snug text-white">{story.headline}</p></div>
              </li>)}
            </ol>}
            <Link href={edition ? `/current-affairs/${edition.date}` : "/current-affairs"} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brass-soft px-4 text-sm font-extrabold text-ink outline-offset-4 hover:bg-white focus-visible:outline-2 focus-visible:outline-brass-soft">{edition ? "Read the latest brief" : "Explore current affairs"}<ArrowUpRight className="size-4" aria-hidden /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {[
              { title: "Daily CA Quiz", label: "Test recall", copy: "Turn headlines into exam questions.", href: quizHref, Icon:ListChecks },
              { title: "Monthly CA Capsule", label: "Revision file", copy: "Revisit the month without rereading every daily brief.", href: capsule ? `/current-affairs/monthly/${capsule.edition}` : undefined, Icon:CalendarDays },
            ].map(({title,label,copy,href,Icon})=>{
              const body=<><span className="inline-flex w-fit rounded-xl bg-amber-100 p-2.5 text-amber-950"><Icon className="size-5" aria-hidden /></span><p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p><h3 className="mt-1 text-lg font-extrabold leading-tight text-ink">{title}</h3><p className="dp-description mt-2 text-sm leading-relaxed text-slate-600">{copy}</p>{href && <ArrowUpRight className="absolute right-4 top-4 size-4 text-slate-500 group-hover:text-ink" aria-hidden />}{!href && <p className="mt-2 text-xs font-semibold text-slate-500">Check back for a published edition.</p>}</>;
              return href ? <Link key={title} href={href} className={smallLink}>{body}</Link> : <div key={title} className={smallLink}>{body}</div>;
            })}
            <div aria-labelledby="home-free-library" className="relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2">
              <div className="grid gap-3 min-[370px]:grid-cols-[1fr_7.5rem] min-[370px]:items-center sm:grid-cols-[1fr_9rem]">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-slate-600"><BookOpen className="size-4" aria-hidden />Revision library</p>
                  <h3 id="home-free-library" className="mt-2 text-xl font-black leading-tight tracking-tight text-ink">Free eBook Library</h3>
                  <p className="dp-description mt-2 text-sm leading-relaxed text-slate-600">Exam-focused books with practice MCQs and instant scorecards.</p>
                  <Link href="/library" className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-extrabold text-ink outline-offset-4 hover:border-slate-500 focus-visible:outline-2 focus-visible:outline-blue-700">Browse library <ArrowUpRight className="size-4" aria-hidden /></Link>
                </div>
                <div data-ebook-cover-stack className="relative mx-auto h-36 w-28 shrink-0 sm:h-40 sm:w-32" aria-hidden="true">
                  {covers.map((book,index) => {
                    const order = covers.length - 1 - index;
                    const styles = [{x:0,y:3,r:4},{x:-19,y:5,r:-13},{x:19,y:4,r:13},{x:-26,y:0,r:-22}][order] ?? {x:0,y:0,r:0};
                    return (
                      // eslint-disable-next-line @next/next/no-img-element -- existing static library cover assets
                      <img key={book.slug} src={libraryPageSrc(book.slug,1)} alt="" width={100} height={142} loading="lazy" draggable={false}
                        className="absolute left-1/2 top-1/2 h-24 w-[4.25rem] rounded-md border border-slate-200 object-cover shadow-lg sm:h-[6.75rem] sm:w-[4.75rem]"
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
