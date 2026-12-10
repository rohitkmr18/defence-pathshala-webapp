import Link from "next/link";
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
    <main className="min-h-screen bg-gray-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Defence Pathshala</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Monetisation</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">Revenue, coin liabilities and the paid catalogue. Administrator accounts are excluded from every figure. Bonus coins are never revenue.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50">
            <ArrowLeft className="h-3.5 w-3.5" /><span>Return to Dashboard</span>
          </Link>
        </div>
        <MonetisationAdmin />
      </div>
    </main>
  );
}
