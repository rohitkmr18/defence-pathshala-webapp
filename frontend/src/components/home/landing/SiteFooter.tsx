import Link from "@/components/common/AppLink";
import DPLogo from "@/components/common/DPLogo";
import SocialLinks from "@/components/public/SocialLinks";
import { FOUNDER } from "@/lib/brand";
import type { HomeCourses } from "@/lib/learn/home";
import { latestMonthlyCapsule } from "@/lib/monthly-capsules";
import { WRAP } from "./ui";

/** The foot of the homepage and the About page: every public hub, one tap away. */
export default function SiteFooter({ courses }: { courses: HomeCourses | null }) {
  const capsule = latestMonthlyCapsule();
  const footer = [
    { title: "Practice", links: [
      { href: "/dashboard/practice?paper=gs", label: "Decode PYQs" },
      { href: "/pyqs/cds", label: "CDS PYQs" },
      { href: "/pyqs/capf", label: "CAPF PYQs" },
      { href: "/pyqs/nda", label: "NDA PYQs" },
      { href: "/dashboard", label: "Dashboard" },
    ] },
    { title: "Mock tests", links: [
      { href: "/mock-tests", label: "DP Mock Tests" },
      { href: "/mock-tests/cds", label: "CDS Mock Tests" },
      { href: "/mock/capf-p1", label: "CAPF Paper I Mock" },
      { href: "/mock-tests/nda", label: "NDA Mock Tests" },
      { href: "/afcat", label: "AFCAT Mock Tests" },
    ] },
    ...(courses ? [{ title: "Courses", links: courses.list.map((c) => ({ href: `${courses.base}/learn/courses/${c.sku}`, label: `${c.title} Course` })) }] : []),
    { title: "Free resources", links: [
      { href: "/current-affairs", label: "Current Affairs" },
      ...(capsule ? [{ href: `/current-affairs/monthly/${capsule.edition}`, label: "Monthly Capsule" }] : []),
      { href: "/library", label: "Free Library" },
      { href: "/exams/cds", label: "CDS Exam" },
      { href: "/exams/capf", label: "CAPF Exam" },
      { href: "/exams/nda", label: "NDA Exam" },
      { href: "/exams/afcat", label: "AFCAT Exam Guide" },
    ] },
    { title: "Company", links: [
      { href: "/about", label: "About" },
      { href: "/auth/login", label: "Login" },
    ] },
  ];

  return (
    <footer className="border-t border-white/15 bg-ink pb-32 pt-14 text-slate-300">
      <div className={WRAP}>
        <div className="grid gap-10 xl:grid-cols-[1fr_2.4fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <DPLogo lit className="h-8 w-auto" />
              <span className="font-bold text-white">Defence Pathshala</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">Free PYQ practice, UPSC-pattern mocks and post-mock analysis for CDS, CAPF AC, NDA and AFCAT.</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed">Built by {FOUNDER.name}. {FOUNDER.line}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {footer.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-brass-soft">{col.title}</p>
                <ul className="mt-2">
                  {col.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 text-sm transition-colors hover:text-white">{l.label}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 border-t border-white/20 pt-6">
          <p className="mb-3 text-sm font-medium text-white">Connect with Defence Pathshala</p>
          <SocialLinks theme="dark" />
        </div>
      </div>
    </footer>
  );
}
