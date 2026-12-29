import Link from "@/components/common/AppLink";
import { ArrowRight, ArrowUpRight, ClipboardCheck, Gauge, Layers, Mail, MessageCircleQuestion, Quote } from "lucide-react";
import { InstagramLogo, WhatsAppLogo, YouTubeLogo } from "@/components/public/SocialLinks";
import LandingNav from "@/components/home/landing/LandingNav";
import ProtectedPortrait from "@/components/home/landing/ProtectedPortrait";
import SiteFooter from "@/components/home/landing/SiteFooter";
import css from "@/components/home/landing/home.module.css";
import { Accent, BAND, Blueprint, BTN_BRASS, BTN_EDGE, CARD, Eyebrow, Heading, Lead, LINK, MONO, RING, WRAP } from "@/components/home/landing/ui";
import { FOUNDER } from "@/lib/brand";
import { CONTACT_EMAIL } from "@/lib/contact";
import { FOUNDERS } from "@/lib/founders";
import { homeCourses } from "@/lib/learn/home";
import { SOCIAL_CHANNELS } from "@/lib/social-links";

const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Query from a Defence Pathshala aspirant")}&body=${encodeURIComponent(
  "Hi Defence Pathshala team,\n\nName:\nTarget exam (CDS / AFCAT / NDA / CAPF):\nAttempt / year:\n\nMy query:\n\n\nThanks!",
)}`;
const INSTAGRAM = SOCIAL_CHANNELS[0];

const PILLARS = [
  {
    icon: Layers,
    title: "Decoded PYQs",
    body: "A decade of CDS, AFCAT, NDA and CAPF papers, every question tagged by subject, topic and concept, so you see what the exam actually repeats.",
    href: "/dashboard/practice",
    cta: "Start PYQs free",
  },
  {
    icon: ClipboardCheck,
    title: "Mocks with a real debrief",
    body: "Full-length mocks scored exactly like the exam, then a section-by-section debrief: where marks leaked, where time went, what to fix first.",
    href: "/mock-tests",
    cta: "Take a free mock",
  },
  {
    icon: Gauge,
    title: "A dashboard that keeps you honest",
    body: "Accuracy by subject, weak topics, mistakes to revisit and a daily streak, so every session starts from what matters most.",
    href: "/dashboard",
    cta: "Open your dashboard",
  },
];

const JOURNEY = [
  { when: "2015", title: "Class XII, CBSE", body: "Cleared the boards." },
  { when: "2015", title: "IIT-JEE & NDA", body: "Qualified both in the same year." },
  { when: "2015 – 2019", title: "IIT Kanpur", body: "B.Tech, Mechanical Engineering." },
  { when: "2020", title: "UPSC CAPF (AC)", body: "All India Rank 163." },
  { when: "2020 – 2021", title: "CDS × 4", body: "Qualified the CDS written exam four times." },
];

const LOGOS = { Instagram: InstagramLogo, YouTube: YouTubeLogo, "WhatsApp Channel": WhatsAppLogo } as const;
const CHANNEL_NOTE: Record<string, string> = {
  Instagram: "Daily questions, exam updates, and DMs for doubts",
  YouTube: "Strategy sessions and solved papers",
  "WhatsApp Channel": "Notifications and new releases, straight to your phone",
};

/** Who built it, where to follow them, then what they built and why. In the homepage's own look. */
export default function AboutPage() {
  const courses = homeCourses();
  return (
    <main className="min-h-screen bg-field text-ink [--focus-ring:currentColor]" style={{ overflowX: "clip" }}>
      <LandingNav home={false} coursesHref={courses && `${courses.base}/learn/courses`} />

      <section id="opening" aria-labelledby="about-title" className="relative isolate overflow-hidden bg-night text-white">
        <div aria-hidden className={`${css.night} absolute inset-0 -z-10`} />
        <div aria-hidden className={`${css.stars} absolute inset-0 -z-10`} />
        <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-16 w-[330vw] -translate-x-1/2 max-lg:hidden"><div className={`${css.horizon} absolute left-0 top-0 aspect-square w-full rounded-full`} /></div>
        <div className={`${WRAP} grid grid-cols-[minmax(0,1fr)] gap-x-14 pb-12 pt-[5.4rem] sm:pb-16 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:pb-24 lg:pt-36`}>
          <div className="lg:col-start-1 lg:self-end">
            <p className={`${MONO} ${css.enter} text-[11px] tracking-[0.24em] text-brass-soft`}>About Defence Pathshala</p>
            <h1 id="about-title" className={`${css.enter} mt-3 text-[1.85rem] font-black leading-[1.06] tracking-[-0.03em] min-[375px]:text-[2.05rem] sm:mt-5 sm:text-5xl lg:text-[2.6rem] xl:text-[3.2rem]`} style={{ animationDelay: "60ms" }}>
              <span className="block">One built the method.</span> <span className="block">One built the mission.</span> <span className={`${css.metal} block`}>Both built it for you.</span>
            </h1>
          </div>

          <ul aria-label="Co-founders" className={`${css.enter} ${css.slab} mt-5 divide-y divide-white/10 rounded-3xl px-4 sm:mt-9 sm:px-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center`} style={{ animationDelay: "160ms" }}>
            {FOUNDERS.map((f) => (
              <li key={f.id} id={f.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 py-3.5 sm:gap-x-5 sm:py-7">
                <ProtectedPortrait src={f.photo} position="center" label={`${f.name}, ${f.role}, Defence Pathshala`} className="size-14 shrink-0 rounded-full ring-2 ring-brass/70 sm:size-[5.25rem]" />
                <div className="min-w-0 self-center">
                  <h2 className="text-lg font-black leading-tight tracking-tight sm:text-2xl">{f.name}</h2>
                  <p className="mt-0.5 text-[13px] font-semibold leading-snug text-brass-soft sm:text-sm">{f.role} <span className="font-medium text-slate-300 max-sm:block">{f.focus}</span></p>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-300 max-sm:hidden">{f.body}</p>
                </div>
                <ul aria-label={`${f.name}, in short`} className="col-span-2 mt-2.5 flex flex-wrap gap-1.5 sm:col-span-1 sm:col-start-2 sm:mt-3.5 sm:gap-1.5">{f.chips.map((c) => <li key={c} className={`${css.gold} whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-brass-soft sm:px-2.5 sm:py-1 sm:text-xs sm:tracking-normal`}>{c}</li>)}</ul>
              </li>
            ))}
          </ul>

          <section aria-labelledby="follow-title" className={`${css.enter} mt-5 sm:mt-9 lg:col-span-2 lg:row-start-3 lg:mt-14`} style={{ animationDelay: "260ms" }}>
            <h2 id="follow-title" className={`${MONO} text-[11px] tracking-[0.2em] text-brass-soft`}>Follow and message us</h2>
            <ul className="mt-2.5 grid gap-2 sm:mt-3 sm:grid-cols-3 sm:gap-4">
              {SOCIAL_CHANNELS.map((c) => {
                const Logo = LOGOS[c.name];
                return (
                  <li key={c.name}><a href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${c.name}: ${c.handle} (opens in a new tab)`} className={`${css.float} ${css.glass} group flex h-full items-center gap-3.5 rounded-2xl px-4 py-2 transition-colors hover:border-brass-soft/60 sm:items-start sm:p-5 [&_svg:first-child]:size-8 sm:[&_svg:first-child]:size-10 ${RING}`}>
                    <Logo />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-xs font-semibold text-slate-300">{c.name}</span>
                      <span className="mt-0.5 block text-[15px] font-black tracking-tight [overflow-wrap:anywhere] sm:text-base lg:text-lg">{c.handle}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-slate-300 max-sm:hidden">{CHANNEL_NOTE[c.name]}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-slate-400 transition-colors group-hover:text-brass-soft sm:self-start" />
                  </a></li>
                );
              })}
            </ul>
          </section>

          <div className={`${css.enter} mt-7 lg:col-start-1 lg:row-start-2 lg:mt-6 lg:self-start`} style={{ animationDelay: "120ms" }}>
            <p className="max-w-xl text-pretty text-[15px] leading-relaxed text-slate-300 sm:text-lg">
              Defence Pathshala turns years of previous-year papers into practice that tells you what to study next, for
              CDS, AFCAT, NDA and CAPF aspirants. Free to start, no coaching-centre noise.
            </p>
            <div className="mt-5 grid max-w-md grid-cols-2 gap-2.5 sm:mt-7">
              <Link href="/dashboard/practice" className={`${BTN_BRASS} max-sm:!px-2 max-sm:text-[15px]`}>Start PYQs free<ArrowRight aria-hidden className="size-4 max-sm:hidden" /></Link>
              <Link href="/mock-tests" className={`${BTN_EDGE} max-sm:!px-2 max-sm:text-[15px]`}>Take a free mock</Link>
            </div>
          </div>
        </div>
        <div aria-hidden className={`${css.edge} absolute inset-x-0 bottom-0 h-px`} />
      </section>

      <section aria-labelledby="what-heading" className={`relative ${BAND}`}>
        <div aria-hidden className="dp-blueprint-light absolute inset-0" />
        <div className={`${WRAP} relative`}>
          <Eyebrow>What we do</Eyebrow>
          <Heading id="what-heading">Study what the exam <Accent>actually asks.</Accent></Heading>
          <ul className="mt-7 grid gap-3 sm:mt-12 sm:gap-5 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body, href, cta }) => (
              <li key={title} className={`${CARD} flex flex-col !rounded-3xl p-5 shadow-[0_24px_60px_-30px_rgba(10,22,40,0.35)] sm:p-7`}>
                <span aria-hidden className="flex size-11 items-center justify-center rounded-xl bg-ink text-brass-soft"><Icon className="size-5" /></span>
                <h3 className="mt-4 text-xl font-black leading-tight tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{body}</p>
                <p className="mt-auto pt-3"><Link href={href} className={`${LINK} text-blue-700`}>{cta}<ArrowRight aria-hidden className="size-4" /></Link></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="journey-heading" className={`relative isolate overflow-hidden bg-ink text-white ${BAND}`}>
        <Blueprint />
        <div className={`${WRAP} relative`}>
          <Eyebrow dark>Rohit’s journey</Eyebrow>
          <Heading id="journey-heading" className="max-w-3xl">From Class XII to AIR 163: <Accent dark>the exams Rohit cleared.</Accent></Heading>
          <Lead className="text-slate-300">Most exams on this path are the ones Defence Pathshala helps you prepare for today.</Lead>
          <ol className="relative mt-9 grid gap-6 border-l border-brass/40 pl-6 sm:mt-14 sm:grid-cols-5 sm:gap-4 sm:border-l-0 sm:border-t sm:pl-0 sm:pt-7">
            {JOURNEY.map((step) => (
              <li key={step.title} className="relative">
                <span aria-hidden className="absolute -left-[30px] top-1 size-[11px] rounded-full bg-brass-soft shadow-[0_0_14px_3px_rgb(227_199_102/0.45)] sm:-top-[34px] sm:left-0" />
                <p className="font-mono text-xs font-bold text-brass-soft">{step.when}</p>
                <p className="mt-1 text-lg font-black leading-tight tracking-tight">{step.title}</p>
                <p className="mt-1 text-sm leading-snug text-slate-300">{step.body}</p>
              </li>
            ))}
          </ol>
          <figure className={`${css.float} ${css.paper} relative mt-10 overflow-hidden rounded-3xl p-6 sm:mt-16 sm:p-10 lg:grid lg:grid-cols-[0.8fr_1.2fr] lg:gap-12 lg:p-12`}>
            <Quote aria-hidden className="absolute -right-3 -top-3 size-28 rotate-180 text-brass/15 lg:-bottom-4 lg:left-8 lg:right-auto lg:top-auto lg:size-44" />
            <div>
              <Eyebrow>A message from Rohit</Eyebrow>
              <p className="mt-3 text-balance text-2xl font-black leading-[1.1] tracking-tight sm:text-4xl">{FOUNDER.message.headline}</p>
            </div>
            <div className="max-lg:mt-5">
              <blockquote className="space-y-3.5 text-[15px] leading-relaxed text-slate-700 sm:text-base">
                {FOUNDER.message.paragraphs.map((p) => <p key={p}>{p}</p>)}
                <p className="font-bold text-ink">{FOUNDER.message.closing}</p>
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3.5 border-t border-slate-200 pt-5">
                <ProtectedPortrait src={FOUNDERS[0].photo} position="center" label={`${FOUNDER.name}, signing this message`} className="size-12 shrink-0 rounded-full ring-2 ring-brass/70" />
                <span><span className="block font-black leading-tight">{FOUNDER.name}</span><span className="mt-0.5 block text-sm text-slate-600">Co-founder, Defence Pathshala</span></span>
              </figcaption>
            </div>
          </figure>
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-heading" className={`relative scroll-mt-14 sm:scroll-mt-16 ${BAND}`}>
        <div aria-hidden className="dp-blueprint-light absolute inset-0" />
        <div className={`${WRAP} relative`}>
          <Eyebrow>Contact us</Eyebrow>
          <Heading id="contact-heading">Stuck on a question? <Accent>Ask us.</Accent></Heading>
          <div className="mt-7 grid gap-3 sm:mt-12 sm:gap-5 md:grid-cols-2">
            <a href={INSTAGRAM.href} target="_blank" rel="noopener noreferrer" className={`${css.float} ${css.rim} group rounded-3xl p-6 text-white sm:p-8 ${RING}`}>
              <span className="flex items-center gap-2 text-sm font-bold text-brass-soft"><MessageCircleQuestion className="size-4" aria-hidden />Doubts</span>
              <span className="mt-2 block text-2xl font-black tracking-tight">DM us on Instagram</span>
              <span className="mt-2 block text-[15px] leading-relaxed text-slate-300">Send the question, or a screenshot of it, to {INSTAGRAM.handle} and we will help you work it out.</span>
              <span className="mt-5 flex items-center gap-2 font-bold"><InstagramLogo />Open Instagram<ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></span>
            </a>
            <a href={MAILTO} className={`${CARD} group !rounded-3xl p-6 shadow-[0_24px_60px_-30px_rgba(10,22,40,0.35)] sm:p-8 ${RING}`}>
              <span className="flex items-center gap-2 text-sm font-bold text-slate-600"><Mail className="size-4" aria-hidden />Email</span>
              <span className="mt-2 block text-2xl font-black tracking-tight">Write to us</span>
              <span className="mt-2 block text-[15px] leading-relaxed text-slate-600">Feedback, partnerships or anything longer than a DM. Opens a ready-to-send draft.</span>
              <span className="mt-5 flex items-center gap-2 break-all font-bold text-blue-700">{CONTACT_EMAIL}<ArrowRight aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-1" /></span>
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="start-title" className={`relative isolate overflow-hidden bg-ink text-center text-white ${BAND}`}>
        <Blueprint glow="left-1/2 -translate-x-1/2 top-0" />
        <div className={`${WRAP} relative`}>
          <Eyebrow dark>Your turn</Eyebrow>
          <Heading id="start-title">Start with one <Accent dark>real question.</Accent></Heading>
          <div className="mx-auto mt-7 flex max-w-md flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/practice" className={BTN_BRASS}>Start PYQs free<ArrowRight aria-hidden className="size-4" /></Link>
            <Link href="/mock-tests" className={`${BTN_EDGE}`}>Take a free mock</Link>
          </div>
        </div>
      </section>
      <SiteFooter courses={courses} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "AboutPage",
        "@id": "https://www.defencepathshala.in/about", url: "https://www.defencepathshala.in/about",
        name: "About Defence Pathshala",
        mainEntity: { "@id": "https://www.defencepathshala.in/#organization" },
        isPartOf: { "@id": "https://www.defencepathshala.in/#website" },
      }) }} />
    </main>
  );
}
