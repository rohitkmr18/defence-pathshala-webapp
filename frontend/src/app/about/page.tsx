import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Gauge, Layers, Mail, MessageCircleQuestion, Quote, Send } from "lucide-react";
import { SOCIAL_CHANNELS } from "@/lib/social-links";
import { InstagramLogo, WhatsAppLogo, YouTubeLogo } from "@/components/public/SocialLinks";
import { FOUNDER } from "@/lib/brand";

import { CONTACT_EMAIL } from "@/lib/contact";
const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Query from a Defence Pathshala aspirant")}&body=${encodeURIComponent(
  "Hi Defence Pathshala team,\n\nName:\nTarget exam (CDS / AFCAT / NDA / CAPF):\nAttempt / year:\n\nMy query:\n\n\nThanks!",
)}`;
const INSTAGRAM = SOCIAL_CHANNELS.find((c) => c.name === "Instagram")!.href;

const eyebrow = "font-mono text-[11px] font-semibold uppercase tracking-[0.22em]";

const PILLARS = [
  {
    icon: Layers,
    title: "Decoded PYQs",
    body: "A decade of CDS, AFCAT, NDA and CAPF papers, every question tagged by subject, topic and concept, so you see what the exam actually repeats.",
  },
  {
    icon: ClipboardCheck,
    title: "Mocks with a real debrief",
    body: "Full-length mocks scored exactly like the exam, then a section-by-section debrief: where marks leaked, where time went, what to fix first.",
  },
  {
    icon: Gauge,
    title: "A dashboard that keeps you honest",
    body: "Accuracy by subject, weak topics, mistakes to revisit and a daily streak, so every session starts from what matters most.",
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

type Member = {
  name: string;
  role: string;
  focus: string;
  body: string;
  photo: string;
  chips: string[];
  delay: string;
};

const TEAM: Member[] = [
  {
    name: "Muskan Kaim",
    role: "Co-founder",
    focus: "Business · Marketing · Growth",
    body: "Runs Defence Pathshala day to day: the community, partnerships and the way DP reaches aspirants across the country.",
    photo: "/team/muskan.jpg",
    chips: ["Operations", "Community", "Partnerships"],
    delay: "0ms",
  },
  {
    name: "Rohit Kumar",
    role: "Co-founder",
    focus: "Exam method · Question analysis",
    body: "The exam mind behind the method. He decoded the previous-year papers that the question bank, mocks and debriefs are built on.",
    photo: "/team/rohit.jpg",
    chips: ["IIT Kanpur", "UPSC CAPF AC · AIR 163", "CDS written × 4"],
    delay: "120ms",
  },
];

function TeamCard({ member }: { member: Member }) {
  return (
    <article
      className="dp-rise group relative isolate overflow-hidden rounded-[1.75rem] bg-ink text-white shadow-xl shadow-slate-900/15 ring-1 ring-white/10 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-slate-900/25 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      style={{ animationDelay: member.delay }}
    >
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/6]">
        <Image
          src={member.photo}
          alt={`${member.name}, ${member.role}, Defence Pathshala`}
          fill
          sizes="(min-width: 768px) 440px, 100vw"
          className="object-cover object-top transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <div aria-hidden className="dp-sheen pointer-events-none absolute inset-0" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className={`${eyebrow} text-brass-soft`}>{member.role}</p>
          <h3 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{member.name}</h3>
          <p className="mt-1 text-sm font-semibold text-slate-300">{member.focus}</p>
        </div>
      </div>
      <div className="space-y-4 p-5 pt-1 sm:p-6 sm:pt-1">
        <p className="dp-description text-sm leading-relaxed text-slate-300 sm:text-[15px]">{member.body}</p>
        <ul className="flex flex-wrap gap-2">
          {member.chips.map((chip) => (
            <li key={chip} className="rounded-full border border-brass/30 bg-brass/10 px-3 py-1 text-xs font-bold text-brass-soft">
              {chip}
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] ring-1 ring-inset ring-brass/0 transition duration-500 group-hover:ring-brass/40" />
    </article>
  );
}

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-field pb-24 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-16 px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {/* Hero */}
        <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-72 w-72 rounded-full bg-brass/15 blur-3xl" />
          <div className="dp-rise relative max-w-3xl space-y-5">
            <p className={`${eyebrow} text-brass-soft`}>{"// About Defence Pathshala"}</p>
            <h1 className="text-3xl font-black tracking-tight sm:text-5xl sm:leading-[1.1]">
              One built the method. One built the mission. <span className="text-brass">Both built it for you.</span>
            </h1>
            <p className="dp-description text-base leading-relaxed text-slate-300 sm:text-lg">
              Defence Pathshala turns years of previous-year papers into practice that tells you what to study next, for
              CDS, AFCAT, NDA and CAPF aspirants. Free to start, no coaching-centre noise.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/dashboard/question-bank" className="inline-flex items-center gap-2 rounded-xl bg-brass px-5 py-3 text-sm font-black text-ink shadow-lg shadow-black/20 transition hover:bg-brass-soft">
                Start practising <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href="#contact" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                Talk to us
              </a>
            </div>
          </div>
        </section>

        {/* What DP does */}
        <section aria-labelledby="what-heading" className="space-y-6">
          <div className="max-w-2xl">
            <p className={`${eyebrow} text-slate-500`}>What we do</p>
            <h2 id="what-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Study what the exam actually asks.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }, i) => (
              <div key={title} className="dp-rise rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" style={{ animationDelay: `${i * 80}ms` }}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-brass"><Icon className="h-5 w-5" aria-hidden /></span>
                <h3 className="mt-4 font-black">{title}</h3>
                <p className="dp-description mt-1.5 text-sm leading-relaxed text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section aria-labelledby="team-heading" className="space-y-6">
          <div className="max-w-2xl">
            <p className={`${eyebrow} text-slate-500`}>The team</p>
            <h2 id="team-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Two people, one job: your selection.</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {TEAM.map((member) => <TeamCard key={member.name} member={member} />)}
          </div>
        </section>

        {/* Journey */}
        <section aria-labelledby="journey-heading" className="relative isolate overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10">
          <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10 opacity-60" />
          <p className={`${eyebrow} text-brass-soft`}>Rohit&apos;s journey</p>
          <h2 id="journey-heading" className="mt-2 max-w-2xl text-2xl font-black tracking-tight sm:text-3xl">
            From Class XII to AIR 163: the exams Rohit cleared.
          </h2>
          <p className="dp-description mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
            Most exams on this path are the ones Defence Pathshala helps you prepare for today.
          </p>
          <ol className="relative mt-8 space-y-6 border-l border-brass/30 pl-6 sm:grid sm:grid-cols-5 sm:gap-4 sm:space-y-0 sm:border-l-0 sm:border-t sm:pl-0 sm:pt-6">
            {JOURNEY.map((step, i) => (
              <li key={step.title} className="dp-rise relative" style={{ animationDelay: `${i * 90}ms` }}>
                <span aria-hidden className="absolute -left-[29px] top-1 h-3 w-3 rounded-full bg-brass ring-4 ring-ink sm:-top-[31px] sm:left-0" />
                <p className="font-mono text-xs font-bold text-brass-soft">{step.when}</p>
                <p className="mt-1 font-black">{step.title}</p>
                <p className="dp-description mt-0.5 text-sm text-slate-400">{step.body}</p>
              </li>
            ))}
          </ol>

          <figure className="dp-rise relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <Quote aria-hidden className="absolute -right-2 -top-2 h-24 w-24 rotate-180 text-brass/10" />
            <p className={`${eyebrow} text-brass-soft`}>A message from Rohit</p>
            <blockquote className="mt-3">
              <p className="text-xl font-black leading-snug tracking-tight sm:text-2xl">{FOUNDER.message.headline}</p>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {FOUNDER.message.paragraphs.map((p) => <p className="dp-description" key={p}>{p}</p>)}
                <p className="dp-description text-white">{FOUNDER.message.closing}</p>
              </div>
            </blockquote>
            <figcaption className="mt-5">
              <span aria-hidden className="block font-serif text-2xl italic tracking-tight text-brass-soft">Rohit Kumar</span>
              <span className="mt-0.5 block text-xs text-slate-400">{FOUNDER.name} · Co-founder, Defence Pathshala</span>
            </figcaption>
          </figure>
        </section>

        {/* Contact */}
        <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-24 space-y-6">
          <div className="max-w-2xl">
            <p className={`${eyebrow} text-slate-500`}>Contact us</p>
            <h2 id="contact-heading" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Stuck on a question? Ask us.</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="group relative isolate overflow-hidden rounded-2xl bg-ink p-6 text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5">
              <div aria-hidden className="absolute -right-10 -top-10 -z-10 h-40 w-40 rounded-full bg-[#E1306C]/25 blur-3xl transition group-hover:bg-[#E1306C]/40" />
              <span className="inline-flex items-center gap-2 text-sm font-bold text-brass-soft"><MessageCircleQuestion className="h-4 w-4" aria-hidden /> Doubts</span>
              <p className="mt-2 text-xl font-black">DM us on Instagram</p>
              <p className="dp-description mt-1.5 text-sm leading-relaxed text-slate-300">Send the question, or a screenshot of it, to @defencepathshala.in and we will help you work it out.</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold">
                <InstagramLogo /> Open Instagram <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden />
              </span>
            </a>
            <a href={MAILTO} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"><Mail className="h-4 w-4" aria-hidden /> Email</span>
              <p className="mt-2 text-xl font-black">Write to us</p>
              <p className="dp-description mt-1.5 text-sm leading-relaxed text-slate-600">Feedback, partnerships or anything longer than a DM. Opens a ready-to-send draft.</p>
              <span className="mt-4 inline-flex items-center gap-2 break-all text-sm font-bold text-ink">
                <Send className="h-4 w-4 shrink-0" aria-hidden /> {CONTACT_EMAIL}
              </span>
            </a>
          </div>

          <ul className="grid gap-3 sm:grid-cols-3">
            {SOCIAL_CHANNELS.map((channel) => {
              const Logo = LOGOS[channel.name];
              return (
                <li key={channel.name}>
                  <a href={channel.href} target="_blank" rel="noopener noreferrer" aria-label={`Defence Pathshala on ${channel.name} (opens in a new tab)`}
                    className="flex h-full items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brass/50 hover:shadow-md">
                    <Logo />
                    <span>
                      <span className="block text-sm font-black">{channel.name}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-slate-500">{CHANNEL_NOTE[channel.name]}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
