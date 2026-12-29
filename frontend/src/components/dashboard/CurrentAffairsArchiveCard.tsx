import Link from "@/components/common/AppLink";
import { ArrowUpRight, Newspaper } from "lucide-react";

export default function CurrentAffairsArchiveCard() {
  return <Link href="/current-affairs" className="group inline-flex min-h-14 w-fit max-w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm outline-offset-4 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-blue-700">
    <span className="shrink-0 rounded-xl bg-amber-100 p-2 text-amber-950"><Newspaper className="size-4" aria-hidden /></span>
    <span className="min-w-0"><span className="block text-sm font-extrabold leading-tight text-ink">Explore today’s current affairs</span><span className="mt-0.5 block text-xs leading-tight text-slate-600">All published editions by date</span></span>
    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-ink motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" />
  </Link>;
}
