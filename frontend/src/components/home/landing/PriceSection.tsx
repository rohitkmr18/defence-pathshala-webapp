import Link from "next/link";
import type { HomeCourses } from "@/lib/learn/home";
import type { PackRate } from "@/lib/wallet/rupee-hint";
import { aboutRupees, rupeeLabel } from "@/lib/wallet/rupee-hint";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { authUrl } from "@/lib/auth-redirect";
import { BAND, BTN, BTN_BLUE, Heading, Lead, WRAP } from "./ui";
import css from "./home.module.css";
import { Tracked } from "./Tracked";

const BIG = "font-[560] leading-[0.85] tracking-[-0.065em]";
const BTN_WHITE = `${BTN} bg-white text-ink hover:bg-slate-200`;

/** What is free and what is not, in one look, so a price is never a surprise later. */
export default function PriceSection({ total, pack, courses }: { total: number | null; pack: PackRate | null; courses: HomeCourses | null }) {
  const mock = aboutRupees(FULL_MOCK_COINS, pack);
  const free = [`${total ? `${total.toLocaleString("en-IN")} ` : ""}past questions, and full papers`, "Dashboard, streak and Mistakes Vault", "Daily current affairs and quiz", "eBooks with practice questions", "Your first full mock", ...(courses ? ["Lesson 1 of every course"] : [])];
  return (
    <section id="pricing" aria-labelledby="price-title" className={`${css.dusk} scroll-mt-16 text-white ${BAND}`}>
      <div className={WRAP}>
        <div className="grid gap-x-16 gap-y-4 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <Heading id="price-title">Most of it is free.</Heading>
          <Lead className="text-slate-300">You pay for extra mocks, the monthly capsule{courses ? " and full courses" : ""}. No subscription, and coins never expire.</Lead>
        </div>
        {/* One price list: the free half first and largest, the two paid parts beside it. */}
        <div className={`${css.pane} mt-10 grid overflow-hidden rounded-[2rem] lg:mt-16 lg:grid-cols-[1.12fr_1fr]`}>
          <div className="flex flex-col p-6 sm:p-10 lg:p-12">
            <h3 className="text-xl font-semibold sm:text-2xl">Practise every day</h3>
            <p className={`${BIG} mt-5 text-[6rem] sm:text-[11rem] lg:text-[13rem]`}>₹0</p>
            <ul className="mb-7 mt-7 lg:mb-9 lg:mt-9 grid gap-x-8 text-[17px] leading-snug text-slate-200 sm:text-lg md:max-lg:grid-cols-2">{free.map((f) => <li key={f} className="border-t border-white/12 py-2.5 lg:py-3">{f}</li>)}</ul>
            <Tracked section="pricing" cta="free_account"><Link href={authUrl("/auth/signup", "/dashboard")} className={`${BTN_BLUE} mt-auto sm:self-start`}>Create a free account</Link></Tracked>
          </div>
          <div className="grid border-white/12 max-lg:border-t lg:border-l">
            {courses && (
              <div className="flex flex-col">
                <div aria-hidden className="grid h-36 grid-cols-3 sm:h-48">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the same small renders as the course section */}
                  {courses.list.map((c) => <img key={c.sku} src={`/home/${c.sku}-small.webp`} alt="" width={320} height={240} loading="lazy" className="size-full object-cover" />)}
                </div>
                <div className="p-6 sm:p-10">
                  <div className="flex items-end justify-between gap-4"><h3 className="text-xl font-semibold leading-tight sm:text-2xl">Fix your Science</h3><p className={`${BIG} text-[3.4rem] text-brass-soft sm:text-[4.6rem]`}>{courses.combo.price}</p></div>
                  <p className="mt-5 max-w-[28rem] text-[17px] leading-relaxed text-slate-200">All three courses in one payment, open for {courses.accessDays} days. They cost {courses.combo.separate} one by one, or {courses.price} for just one.</p>
                  <Tracked section="pricing" cta="combo"><Link href={`${courses.base}/learn/courses#combo`} className={`${BTN_WHITE} mt-6 max-sm:w-full`}>Get all three</Link></Tracked>
                </div>
              </div>
            )}
            <div className="border-white/12 p-6 sm:p-10 [&:not(:first-child)]:border-t">
              <div className="flex items-end justify-between gap-4"><h3 className="text-xl font-semibold leading-tight sm:text-2xl">Sit more mocks</h3><p className={`${BIG} text-[3.4rem] sm:text-[4.6rem]`}>{pack ? rupeeLabel(pack.amountPaise) : "₹99"}</p></div>
              <p className="mt-5 max-w-[28rem] text-[17px] leading-relaxed text-slate-200">{mock ? <>Gets you {pack!.coins} coins. A full mock takes {FULL_MOCK_COINS}, so each one costs {mock}.</> : <>Coin packs start here. A full mock takes {FULL_MOCK_COINS} coins.</>} The same coins open sectional tests and the monthly capsule.</p>
              <Tracked section="pricing" cta="mocks"><Link href="/mock-tests" className={`${BTN_WHITE} mt-6 max-sm:w-full`}>Try your free mock first</Link></Tracked>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
