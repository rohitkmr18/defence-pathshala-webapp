"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { authUrl } from "@/lib/auth-redirect";
import {
  LayoutDashboard,
  Database,
  Newspaper,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  X,
  RefreshCw,
  Target,
  Library,
  ClipboardCheck,
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import EditTargetModal from "@/components/dashboard/EditTargetModal";
import ExamModeSwitcher from "./ExamModeSwitcher";
import { rememberExamMode, useActivePaper, withPaper } from "@/lib/learner-mode";
import DPLogo from "@/components/common/DPLogo";

type NavItem = { name: string; href: string; icon: typeof LayoutDashboard; isDecodePyqs?: boolean; isDpMocks?: boolean; isAdminItem?: boolean };

const baseItems: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    // One entry for the Explore / Practice tabs; see DecodePyqTabs.
    name: "Decode PYQs",
    href: "/dashboard/question-bank",
    icon: Database,
    isDecodePyqs: true,
  },
  {
    name: "Daily Current Affairs",
    href: "/current-affairs",
    icon: Newspaper,
  },
  {
    name: "Free Library",
    href: "/library",
    icon: Library,
  },
];

/** DP Mock Tests (CDS GK) — only when NEXT_PUBLIC_MOCK_CDS_ENABLED is exactly "true". */
/** The sidebar opens the hub that lists every DP mock (CDS GK, CDS English, AFCAT). */
const DP_MOCKS_HREF = "/mock-tests";

interface SidebarProps {
  collapsed?: boolean;
  mobile?: boolean;
  closeMobile?: () => void;
  setCollapsed?: (value: boolean) => void;
  user?: SupabaseUser | null;
}

export default function DashboardSidebar({
  collapsed = false,
  mobile = false,
  closeMobile,
  setCollapsed,
  user,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginHref = authUrl("/auth/login", `${pathname}${searchParams.size ? `?${searchParams}` : ""}`);
  const router = useRouter();
  const activePaper = useActivePaper();
  const [editTargetOpen, setEditTargetOpen] = useState(false);

  const isAdmin =
    user?.email?.toLowerCase() === "rohitcool423@gmail.com" ||
    user?.app_metadata?.role === "admin";

  const dpMocksNav = process.env.NEXT_PUBLIC_MOCK_CDS_ENABLED === "true" && !pathname.startsWith("/afcat");
  const decodePyqsActive = pathname.startsWith("/dashboard/question-bank") || pathname.startsWith("/dashboard/practice");
  const dpMocksActive =
    pathname.startsWith("/mock-tests") ||
    pathname.startsWith("/mock/cds-gk") ||
    pathname.startsWith("/mock/cds-english") ||
    pathname.startsWith("/mock/capf-p1") ||
    (pathname === "/dashboard/practice" && searchParams.get("mode") === "full_paper" && searchParams.get("fp") === "dp");
  const navBase = dpMocksNav
    ? baseItems.flatMap((item) =>
        item.href === "/dashboard/question-bank"
          ? [item, { name: "DP Mock Tests", href: DP_MOCKS_HREF, icon: ClipboardCheck, isDpMocks: true } as NavItem]
          : [item],
      )
    : baseItems;
  const items = isAdmin
    ? [
        ...navBase,
        {
          name: "Admin Dataset Sync",
          href: "/dashboard/admin",
          icon: RefreshCw,
          isAdminItem: true,
        },
      ]
    : navBase;

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    closeMobile?.();
    router.push("/");
    router.refresh();
  }

  return (
    <aside
      className={`
        ${mobile ? "w-72" : collapsed ? "w-[72px]" : "w-64"}
        border-r border-slate-200 bg-white
        flex flex-col shrink-0
        ${mobile ? "" : "hidden lg:flex"}
        transition-all duration-300 ease-out
        min-h-screen
      `}
    >
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="relative border-b border-slate-100 p-4">
        <div className="flex items-center justify-between">
          {mobile && (
            <button
              onClick={closeMobile}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {!collapsed && (
            <Link href="/" className="group block">
              <div className="flex items-center gap-2.5">
                <DPLogo className="h-9 w-auto transition group-hover:opacity-90" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                    Defence Pathshala
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    PYQ Intelligence
                  </p>
                </div>
              </div>
            </Link>
          )}

          {collapsed && !mobile && (
            <Link
              href="/"
              className="group flex items-center justify-center"
            >
              <DPLogo className="h-9 w-auto transition group-hover:opacity-90" />
            </Link>
          )}

          {!mobile && (
            <button
              onClick={() => setCollapsed?.(!collapsed)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Exam product switcher — keeps AFCAT outside official UPSC PYQs */}
      <div className="border-b border-slate-100 px-3 py-3">
        {collapsed && !mobile ? <Link href="/afcat/dashboard" onClick={() => rememberExamMode("afcat")} title="AFCAT Exam Mode" className="block rounded-lg bg-blue-50 px-2 py-2 text-center text-xs font-bold text-blue-700">AF</Link> : <ExamModeSwitcher />}
      </div>

      {/* ── Navigation ──────────────────────────────────────────────────── */}
      <nav className="flex-1 p-3" aria-label="Main navigation">
        <div className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;

            const isDpMocks = item.isDpMocks === true;
            const active = isDpMocks
              ? dpMocksActive
              : item.isDecodePyqs
                ? decodePyqsActive && !(dpMocksNav && dpMocksActive)
                : item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.name}
                href={isDpMocks ? item.href : withPaper(item.href, activePaper)}
                onClick={() => closeMobile?.()}
                title={collapsed && !mobile ? item.name : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150 ${
                  active
                    ? "border border-blue-200/80 bg-blue-50 text-blue-700 font-bold shadow-2xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    active ? "text-blue-600" : "text-slate-500"
                  }`}
                />

                {(!collapsed || mobile) && (
                  <span className="text-sm">{item.name}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <nav aria-label="Secondary navigation" className="border-t border-slate-100 p-3">
        <Link href="/about" onClick={() => closeMobile?.()} title="About" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
          <Shield className="h-5 w-5 shrink-0" />{(!collapsed || mobile) && "About"}
        </Link>
      </nav>

      {/* ── Auth CTA at bottom ───────────────────────────────────────────── */}
      {/* ── Auth CTA at bottom ───────────────────────────────────────────── */}
      {!collapsed ? (
        <div className="border-t border-slate-100 p-4">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-2xs">
                  {user.email?.slice(0, 2).toUpperCase() ?? "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {user.email?.split("@")[0]}
                  </p>
                  <p className="text-[10px] font-semibold text-blue-600">Signed in</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditTargetOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs font-bold text-blue-700 shadow-2xs transition hover:bg-blue-100 cursor-pointer"
              >
                <Target className="h-3.5 w-3.5" />
                Edit Target Exams
              </button>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href={loginHref}
              className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-2.5 text-sm font-bold text-blue-700 shadow-2xs transition hover:bg-blue-100"
            >
              <LogIn className="h-4 w-4 text-blue-600" />
              Login to Practice
            </Link>
          )}
        </div>
      ) : (
        /* Collapsed Desktop State */
        <div className="border-t border-slate-100 p-2 flex flex-col items-center gap-2">
          {user ? (
            <>
              <div
                title={user.email ?? "User"}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-2xs"
              >
                {user.email?.slice(0, 2).toUpperCase() ?? "U"}
              </div>
              <button
                onClick={() => setEditTargetOpen(true)}
                title="Edit Target Exams"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition shadow-2xs cursor-pointer"
              >
                <Target className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition shadow-2xs"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href={loginHref}
              title="Log in"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition shadow-2xs"
            >
              <LogIn className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {user && (
        <EditTargetModal
          isOpen={editTargetOpen}
          onClose={() => setEditTargetOpen(false)}
        />
      )}
    </aside>
  );
}
