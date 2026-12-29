import "server-only";
import Link from "@/components/common/AppLink";
import { BarChart3, ChevronDown, History, Play } from "lucide-react";
import { isMockPaperId, mockSessionHref } from "@/lib/mock/papers";
import { sectionalAttemptsAllowed, sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { walletAdmin, walletRPC } from "@/lib/wallet/server";
import { isUuid } from "@/lib/wallet/validate";

type Full = {
  id: string; started_at: string; status: string;
  paper: { title: string; paper_id?: string } | null;
};
type Sectional = { attemptId: string; exam: string; subject: string; topic: string; createdAt: string; completed: boolean };
export type WalletAttempt = { href?: string; key: string; mode: string; title: string; date: string; completed: boolean };
const dateLabel = (date: string) => Number.isFinite(Date.parse(date))
  ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(date)) : "Date unavailable";

export function WalletAttemptCard({ rows, incomplete }: { rows: WalletAttempt[]; incomplete: boolean }) {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-blue-700 [&::-webkit-details-marker]:hidden">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-950"><History aria-hidden="true" className="size-4" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-ink">Mock attempt history</span>
          <span className="block text-xs text-slate-600">Recent full mocks and sectional tests</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-slate-600 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-slate-100 p-4">
        {incomplete && <p className="text-sm text-slate-600">Some attempt history couldn’t load. Try refreshing the page.</p>}
        {!incomplete && !rows.length && <p className="text-sm text-slate-600">No saved mock attempts yet.</p>}
        {rows.length > 0 && <ul className="divide-y divide-slate-100">
          {rows.map(row => <li key={row.key} className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink [overflow-wrap:anywhere]">{row.title}</p>
              <p className="text-xs text-slate-600">{row.mode} · {dateLabel(row.date)}</p>
            </div>
            {row.href && <Link href={row.href} prefetch={false} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-blue-700">
              {row.completed ? <BarChart3 aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {row.completed ? "See analysis" : "Open attempt"}
            </Link>}
          </li>)}
        </ul>}
      </div>
    </details>
  );
}

export default async function WalletHistory({ ownerId }: { ownerId: string }) {
  const db = walletAdmin();
  const runtime = sectionalRuntime();
  const calls = await Promise.allSettled([
    db.from("mock_sessions").select("id,status,started_at,paper:mock_tests!inner(title,paper_id)")
      .eq("user_id", ownerId).order("started_at", { ascending: false }).limit(20).returns<Full[]>(),
    db.from("afcat_sessions").select("id,status,started_at,paper:afcat_tests!inner(title)")
      .eq("user_id", ownerId).eq("paper.kind", "FULL_MOCK").order("started_at", { ascending: false }).limit(20).returns<Full[]>(),
    runtime && sectionalAttemptsAllowed(ownerId)
      ? walletRPC<Sectional[]>("dp_sectional_history", { p_user: ownerId, p_release: runtime.release })
      : Promise.resolve([] as Sectional[]),
  ] as const);
  const [generic, afcat, sectional] = calls;
  const full = (result: typeof generic, engine: "mock" | "afcat"): WalletAttempt[] =>
    result.status === "fulfilled" && !result.value.error ? (result.value.data ?? []).filter(item => item.paper && isUuid(item.id)).map(item => ({
      mode: "Full mock", title: item.paper!.title, key: engine + item.id, date: item.started_at,
      completed: item.status === "SUBMITTED" || item.status === "EXPIRED",
      href: engine === "afcat" ? `/afcat/lab?session=${item.id}`
        : isMockPaperId(item.paper?.paper_id) ? mockSessionHref(item.paper?.paper_id, item.id) : undefined,
    })) : [];
  const sets = sectional.status === "fulfilled" && Array.isArray(sectional.value) ? sectional.value.filter(item => isUuid(item.attemptId)).map(item => ({
    mode: item.exam + " sectional", title: item.topic && item.topic !== item.subject ? item.topic : item.subject,
    key: item.attemptId, date: item.createdAt, completed: item.completed,
    href: `/mock-tests/sectional/${item.attemptId}`,
  })) : [];
  const rows = [...full(generic, "mock"), ...full(afcat, "afcat"), ...sets]
    .sort((a,b) => Date.parse(b.date) - Date.parse(a.date)).slice(0,20);
  const incomplete = generic.status === "rejected" || !!generic.value.error ||
    afcat.status === "rejected" || !!afcat.value.error || sectional.status === "rejected";
  return <WalletAttemptCard rows={rows} incomplete={incomplete} />;
}
