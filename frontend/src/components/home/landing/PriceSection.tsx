import Link from "next/link";
import type { HomeCourses } from "@/lib/learn/home";
import type { PackRate } from "@/lib/wallet/rupee-hint";
import { aboutRupees, rupeeLabel } from "@/lib/wallet/rupee-hint";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { authUrl } from "@/lib/auth-redirect";
import { BAND, BTN, BTN_BLUE, Heading, Lead, WRAP } from "./ui";
import { Tracked } from "./Tracked";

const PANEL = "flex flex-col rounded-[1.75rem] p-6 sm:p-9";
const BIG = "mt-3 text-[3.2rem] font-semibold leading-none tracking-[-0.055em] sm:text-[4rem]";

/** What is free and what is not, in one look, so a price is never a surprise later. */
export default function PriceSection({ total, pack, courses }: { total: number | null; pack: PackRate | null; courses: HomeCourses | null }) {
  const mock = aboutRupees(FULL_MOCK_COINS, pack);
  const free = [`${total ? `${total.toLocaleString("en-IN")} ` : ""}past questions, and full papers`, "Dashboard, streak and Mistakes Vault", "Daily current affairs and quiz", "eBooks with practice questions", "Your first full mock", ...(courses ? ["Lesson 1 of every course"] : [])];
  return (
    <section id="pricing" aria-labelledby="price-title" className={`dp-studio scroll-mt-16 text-white ${BAND}`}>
      <div className={WRAP}>
        <Heading id="price-title">Most of it is free.</Heading>
        <Lead className="mt-4 text-slate-300">You pay for extra mocks, the monthly capsule{courses ? " and full courses" : ""}. No subscription, and coins never expire.</Lead>
        <div className={`mt-10 grid gap-4 lg:mt-14 lg:gap-6 ${courses ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          <div className={`${PANEL} dp-tile`}>
            <h3 className="text-xl font-semibold">Practise every day</h3>
            <p className={BIG}>₹0</p>
            <ul className="mb-7 mt-5 grid gap-1.5 text-[17px] leading-snug text-slate-200">{free.map((f) => <li key={f}>{f}</li>)}</ul>
            <Tracked section="pricing" cta="free_account"><Link href={authUrl("/auth/signup", "/dashboard")} className={`${BTN_BLUE} mt-auto`}>Create a free account</Link></Tracked>
          </div>
          <div className={`${PANEL} dp-tile`}>
            <h3 className="text-xl font-semibold">Sit more mocks</h3>
            <p className={BIG}>{pack ? rupeeLabel(pack.amountPaise) : "₹99"}</p>
            <p className="mb-7 mt-5 text-[17px] leading-snug text-slate-200">{mock ? <>Gets you {pack!.coins} coins. A full mock takes {FULL_MOCK_COINS}, so each one costs {mock}.</> : <>Coin packs start here. A full mock takes {FULL_MOCK_COINS} coins.</>} The same coins open sectional tests and the monthly capsule.</p>
            <Tracked section="pricing" cta="mocks"><Link href="/mock-tests" className={`${BTN} mt-auto bg-white text-ink hover:bg-slate-200`}>Try your free mock first</Link></Tracked>
          </div>
          {courses && (
            <div className={`${PANEL} dp-brass text-ink`}>
              <h3 className="text-xl font-semibold">Fix your Science</h3>
              <p className={BIG}>{courses.combo.price}</p>
              <p className="mb-7 mt-5 text-[17px] font-medium leading-snug">All three courses in one payment, open for {courses.accessDays} days. They cost {courses.combo.separate} one by one, or {courses.price} for just one.</p>
              <Tracked section="pricing" cta="combo"><Link href={`${courses.base}/learn/courses#combo`} className={`${BTN} mt-auto bg-ink text-white hover:bg-ink-3`}>Get all three</Link></Tracked>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
