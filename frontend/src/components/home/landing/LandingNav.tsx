import Link from "next/link";
import DPLogo from "@/components/common/DPLogo";
import HomeNavMenu from "../HomeNavMenu";
import { RING, WRAP } from "./ui";

/** Quiet on purpose: the question under it is the first thing to tap. */
export default function LandingNav({ coursesHref }: { coursesHref: string | null }) {
  const links = [
    { href: "#pyqs", label: "Past questions" },
    { href: "/mock-tests", label: "Mock tests" },
    ...(coursesHref ? [{ href: coursesHref, label: "Courses" }] : []),
    { href: "/current-affairs", label: "Current affairs" },
  ];
  return (
    <nav aria-label="Primary" className="sticky top-0 z-50 bg-ink text-white">
      <div className={`${WRAP} flex min-h-16 items-center justify-between gap-2 py-2 sm:gap-6 lg:min-h-[5.5rem]`}>
        <Link href="/" className={`flex items-center gap-2.5 rounded-xl ${RING}`}>
          <span className="rounded-lg bg-white p-1"><DPLogo className="h-6 w-auto sm:h-7" /></span>
          <span className="whitespace-nowrap text-base font-semibold tracking-[-0.015em] max-[339px]:hidden sm:text-lg">Defence Pathshala</span>
        </Link>
        <ul className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} className={`inline-flex min-h-11 items-center rounded-lg px-3 text-base text-slate-300 transition-colors hover:text-white ${RING}`}>{l.label}</Link></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <Link href="/auth/login" className={`inline-flex min-h-11 items-center rounded-lg px-3 text-base font-semibold transition-colors hover:text-brass-soft ${RING}`}>Login</Link>
          <HomeNavMenu dark coursesHref={coursesHref} />
        </div>
      </div>
    </nav>
  );
}
