import type { ReactNode } from "react";
import Link from "@/components/common/AppLink";
import { Check } from "lucide-react";
import type { HomeCourses } from "@/lib/learn/home";
import type { PackRate } from "@/lib/wallet/rupee-hint";
import { aboutRupees, rupeeLabel } from "@/lib/wallet/rupee-hint";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { authUrl } from "@/lib/auth-redirect";
import { Accent, BAND, BTN_BRASS, BTN_INK, CARD, Eyebrow, Heading, Lead, MONO, WRAP } from "./ui";
import { Tracked } from "./Tracked";

const Points = ({ items, dark = false }: { items: ReactNode[]; dark?: boolean }) => (
  <ul className="mb-7 mt-5 grid gap-2.5 text-[15px] leading-snug">{items.map((item, i) => <li key={i} className="flex gap-2.5"><Check aria-hidden className={`mt-0.5 size-4 shrink-0 ${dark ? "text-brass-soft" : "text-emerald-600"}`} /><span>{item}</span></li>)}</ul>
);

/** What is free and what is not, in one look, so a price is never a surprise later. */
export default function PriceSection({ total, pack, courses }: { total: number | null; pack: PackRate | null; courses: HomeCourses | null }) {
  const mock = aboutRupees(FULL_MOCK_COINS, pack);
  const free = [`${total ? `${total.toLocaleString("en-IN")} ` : ""}past questions, and full papers`, "Dashboard, streak and Mistakes Vault", "Daily current affairs and quiz", "eBooks with practice questions", "Your first full mock", ...(courses ? ["Lesson 1 of every course"] : [])];
  const card = "flex flex-col rounded-3xl p-6 sm:p-7 max-lg:w-[17.6rem] max-lg:shrink-0 max-lg:snap-center max-lg:p-5", price = "mt-3 text-6xl font-black tracking-tight tabular-nums";
  return (
    <section id="pricing" aria-labelledby="price-title" className={`relative scroll-mt-14 sm:scroll-mt-16 overflow-hidden bg-field text-ink ${BAND}`}>
      <div aria-hidden className="dp-blueprint-light absolute inset-0" />
      <div className={`${WRAP} relative`}>
        <Eyebrow>Pricing</Eyebrow>
        <Heading id="price-title">Most of it <Accent>is free.</Accent></Heading>
        <Lead className="text-slate-600">You pay for extra mocks, the monthly capsule{courses ? " and full courses" : ""}. No subscription, and coins never expire.</Lead>
        <div className={`mt-7 flex items-stretch gap-3 max-lg:-mx-4 max-lg:snap-x max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-6 max-lg:[scrollbar-width:none] sm:gap-4 lg:mt-10 lg:grid ${courses ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          <div className={`${CARD} ${card}`}>
            <h3 className="text-lg font-extrabold">Practise every day</h3>
            <p className={price}>₹0</p>
            <Points items={free} />
            <Tracked section="pricing" cta="free_account"><Link href={authUrl("/auth/signup", "/dashboard")} className={`${BTN_INK} mt-auto`}>Create a free account</Link></Tracked>
          </div>
          {courses && (
            <div className={`${card} relative isolate overflow-hidden border border-brass/50 bg-ink text-white shadow-[0_40px_70px_-30px_rgba(10,22,40,0.75)] lg:-my-5 lg:py-12`}>
              <div aria-hidden className="dp-blueprint absolute inset-0 -z-10" />
              <div className="flex items-start justify-between gap-3"><h3 className="text-lg font-extrabold">Fix your Science</h3><span className={`${MONO} rounded-full border border-brass/40 bg-brass/10 px-2.5 py-1 text-[10px] tracking-[0.14em] text-brass-soft`}>All three</span></div>
              <p className={`${price} text-brass-soft`}>{courses.combo.price}</p>
              <Points dark items={[`${courses.list.map((c) => c.title).join(", ").replace(/, ([^,]*)$/, " and $1")} in one payment`, `Open for ${courses.accessDays} days`, `They cost ${courses.combo.separate} one by one`, `Or take just one for ${courses.price}`]} />
              <div aria-hidden className="mb-6 mt-auto grid grid-cols-3 gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- the same small renders as the course section */}
                {courses.list.map((c) => <img key={c.sku} src={`/home/${c.sku}-small.webp`} alt="" width={320} height={240} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-white/10" />)}
              </div>
              <Tracked section="pricing" cta="combo"><Link href={`${courses.base}/learn/courses#combo`} className={BTN_BRASS}>Get all three</Link></Tracked>
            </div>
          )}
          <div className={`${CARD} ${card}`}>
            <h3 className="text-lg font-extrabold">Sit more mocks</h3>
            <p className={price}>{pack ? rupeeLabel(pack.amountPaise) : "₹99"}</p>
            <Points items={[...(mock ? [`Gets you ${pack!.coins} coins`, `A full mock takes ${FULL_MOCK_COINS}, so each one costs ${mock}`] : ["Coin packs start here", `A full mock takes ${FULL_MOCK_COINS} coins`]), "The same coins open sectional tests and the monthly capsule", "Coins never expire"]} />
            <Tracked section="pricing" cta="mocks"><Link href="/mock-tests" className={`${BTN_INK} mt-auto`}>Try your free mock first</Link></Tracked>
          </div>
        </div>
      </div>
    </section>
  );
}
