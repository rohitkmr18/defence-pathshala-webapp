import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { checkIsAdmin } from "@/lib/admin";
import { walletEnabled } from "@/lib/wallet/config";
import MonetisationAdmin from "./monetisation-admin";

export const dynamic = "force-dynamic";

export default async function MonetisationAdminPage() {
  if (!walletEnabled()) notFound();
  const { isAdmin } = await checkIsAdmin();
  if (!isAdmin) notFound();
  return (
    <main className="min-h-screen bg-[#f7f6f2] text-ink">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d12]">Defence Pathshala</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-ink">Monetisation</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">Revenue, coin liabilities and the paid catalogue. Administrator accounts are excluded from every figure. Bonus coins are never revenue.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 min-h-10 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-2xs transition hover:border-brass hover:bg-[#fbf6e4] focus-visible:outline-[#8a6d12]!">
            <ArrowLeft className="h-3.5 w-3.5" /><span>Return to Dashboard</span>
          </Link>
        </div>
        <MonetisationAdmin />
      </div>
    </main>
  );
}
