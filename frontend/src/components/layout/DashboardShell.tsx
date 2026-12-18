"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { authUrl, WELCOME_COINS_AUTH } from "@/lib/auth-redirect";
import LearnerModeKeeper from "./LearnerModeKeeper";
import { showGlobalMobileNav } from "@/lib/learning-navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import DashboardSidebar from "./DashboardSidebar";
import {
  Menu,
  LogIn,
  LogOut,
  ChevronDown,
  UserPen,
  LayoutDashboard,
  Radar,
  Crosshair,
  Crown,
  Coins,
  GraduationCap,
  Plus,
} from "lucide-react";
import { initialsOf, useProfileName } from "@/lib/use-profile-name";
import { activeNavKey, LEARN_PILOT } from "./DashboardSidebar";
import { useActivePaper, useRememberedExamMode, withPaper } from "@/lib/learner-mode";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import EditTargetModal from "@/components/dashboard/EditTargetModal";
import DPLogo from "@/components/common/DPLogo";
import { useWalletSnapshot, type WalletSnapshot } from "@/lib/wallet/client";

// ─── User avatar / menu ──────────────────────────────────────────────────────

function UserMenu({ user }: { user: SupabaseUser }) {
  const [open, setOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const name = useProfileName(user);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const initials = initialsOf(name);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-1 pl-1 pr-2 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
        aria-label="User menu"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brass to-brass-soft text-[11px] font-black text-ink">
          {initials}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          {/* Dropdown */}
          <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="truncate text-sm font-bold text-slate-900">{name}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="p-1 space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setEditModalOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                <UserPen className="h-4 w-4 text-blue-600" />
                Profile &amp; targets
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}

      <EditTargetModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
      />
    </div>
  );
}

// ─── Login link (reads the query string, so it waits on its own) ─────────────

function LoginLink() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const href = authUrl("/auth/login", `${pathname}${searchParams.size ? `?${searchParams}` : ""}`);
  return (
    <Link href={href} className="flex items-center gap-1.5 rounded-xl bg-brass px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-brass-soft">
      <LogIn className="h-3.5 w-3.5" />
      Login
    </Link>
  );
}

// ─── Mobile bottom bar ───────────────────────────────────────────────────────

const TABS = [
  { key: "command", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, keepPaper: true },
  { key: "decode", label: "Decode", href: "/dashboard/question-bank", icon: Radar, keepPaper: true },
  { key: "drill", label: "Drill", href: "/dashboard/practice", icon: Crosshair, keepPaper: true },
  { key: "mocks", label: "Mocks", href: "/mock-tests", icon: Crown, keepPaper: false },
] as const;
/** Learn pilot: Drill and Decode share one PYQs tab, which frees a slot for Learn. */
const PILOT_TABS = [
  TABS[0],
  { key: "pyqs", label: "PYQs", href: "/dashboard/practice", icon: Crosshair, keepPaper: true },
  { key: "learn", label: "Learn", href: "/learn/courses", icon: GraduationCap, keepPaper: false },
  TABS[3],
] as const;
const tabActive = (tab: string, current: string | null) =>
  tab === current ||
  (tab === "pyqs" && (current === "decode" || current === "drill" || current === "capf2")) ||
  (tab === "learn" && (current === "courses" || current === "ca" || current === "library"));

function MobileTabBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paper = useActivePaper();
  const afcatMode = useRememberedExamMode() === "afcat" || pathname === "/afcat/dashboard";
  const current = activeNavKey(pathname, new URLSearchParams(searchParams.toString()));
  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-nav lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4">
        {(LEARN_PILOT ? PILOT_TABS : TABS).map((tab) => {
          const Icon = tab.icon;
          const active = tabActive(tab.key, current);
          // Pilot: Learn and Mocks are the paid tabs, set apart by a divider and the same brass chip.
          const premium = LEARN_PILOT ? tab.key === "learn" || tab.key === "mocks" : tab.key === "mocks";
          const firstPaid = LEARN_PILOT && tab.key === "learn";
          return (
            <Link key={tab.key} href={tab.key === "command" && afcatMode ? "/afcat/dashboard" : tab.keepPaper ? withPaper(tab.href, paper) : tab.href} aria-current={active ? "page" : undefined}
              aria-label={premium && LEARN_PILOT ? `${tab.label}, premium` : undefined}
              className={`relative flex min-h-[4.25rem] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus-visible:outline-brass-soft! focus-visible:outline-offset-[-4px]! ${premium ? "group" : ""} ${active ? "text-white" : premium ? "text-brass-soft hover:text-white" : "text-slate-400 hover:text-white"}`}>
              {firstPaid && <span aria-hidden className="absolute inset-y-3 left-0 w-px bg-gradient-to-b from-transparent via-brass/60 to-transparent" />}
              {active && <span aria-hidden className="absolute top-0 h-[3px] w-8 rounded-b bg-brass" />}
              {premium ? (
                <span aria-hidden className={`${LEARN_PILOT ? "" : "dp-mocks-crown "}relative -my-1 flex h-8 w-11 items-center justify-center rounded-xl border motion-safe:transition-transform motion-safe:group-active:scale-90 ${active ? "dp-tab-settle border-brass bg-gradient-to-b from-[#fff0aa] to-[#bd8a35] text-ink shadow-[0_2px_14px_#e7c65a40]" : `${LEARN_PILOT ? "" : "dp-tab-ring "}border-brass/50 bg-gradient-to-b from-[#5b412b] to-[#2b211a] text-brass-soft group-hover:border-brass`}`}>
                  <Icon className="h-[19px] w-[19px] motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" strokeWidth={2.15} />
                </span>
              ) : (
                <Icon className={`h-5 w-5 ${active ? "text-brass-soft" : ""}`} aria-hidden />
              )}
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// ─── Main Shell ───────────────────────────────────────────────────────────────

function DashboardShellContent({
  children,
  walletOpen = false,
}: {
  children: React.ReactNode;
  walletOpen?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const pathname = usePathname();
  const showMobileNav = showGlobalMobileNav(pathname);
  const userId = user?.id;
  const showHeaderWallet = walletOpen && (pathname === "/mock-tests" || pathname.startsWith("/mock-tests/"));
  const wallet = useWalletSnapshot(showHeaderWallet && !!userId, userId, "summary");
  const [adminCapability, setAdminCapability] = useState<{ userId: string; pathname: string } | null>(null);
  const canManageDataset = !!userId && adminCapability?.userId === userId && adminCapability.pathname === pathname;

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    fetch("/api/admin/capabilities", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data: unknown = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) {
          setAdminCapability(data && typeof data === "object" && "canManageDataset" in data &&
            data.canManageDataset === true ? { userId, pathname } : null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setAdminCapability(null);
      });
    return () => controller.abort();
  }, [userId, pathname]);

  // Fetch auth state client-side
  useEffect(() => {
    const supabase = createClient();

    // Get initial session
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    const close = window.setTimeout(() => setMobileOpen(false), 0);
    return () => window.clearTimeout(close);
  }, [pathname]);

  return (
    <div style={{ overflowX: "clip" }} className={`flex min-h-screen max-w-full bg-field ${showMobileNav ? "" : "dp-active-attempt"}`}>
      {/* ── Desktop sidebar ─────────────────────────────────────────────── */}
      <Suspense fallback={<div aria-hidden className={`hidden shrink-0 bg-ink lg:block ${collapsed ? "w-[72px]" : "w-64"}`} />}>
        <DashboardSidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          user={user}
          canManageDataset={canManageDataset}
          walletOpen={walletOpen}
        />
      </Suspense>

      {/* ── Mobile sidebar overlay ───────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile sidebar drawer ────────────────────────────────────────── */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Suspense fallback={null}>
          <DashboardSidebar
            mobile
            collapsed={false}
            closeMobile={() => setMobileOpen(false)}
            user={user}
            canManageDataset={canManageDataset}
          walletOpen={walletOpen}
          />
        </Suspense>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main style={{ overflowX: "clip" }} className={`min-w-0 flex-1 lg:pb-0 ${showMobileNav ? "pb-[calc(4.25rem+env(safe-area-inset-bottom))]" : "pb-[env(safe-area-inset-bottom)]"}`}>
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/95 text-white backdrop-blur-nav lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-slate-200 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brass"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Brand */}
            <Link href="/" className="flex items-center gap-2" aria-label="Defence Pathshala home">
              <DPLogo className="h-8 w-auto" />
              <span className="hidden text-sm font-extrabold tracking-tight text-white sm:inline">
                Defence Pathshala
              </span>
            </Link>

            {/* Auth state in top bar */}
            <div className="flex items-center gap-2">
            {showHeaderWallet && !authLoading && <HeaderWallet signedIn={!!userId} wallet={wallet} />}
            {authLoading ? (
              <div className="h-8 w-8 rounded-full bg-white/10 animate-pulse" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
<Suspense fallback={null}><LoginLink /></Suspense>
            )}
            </div>
          </div>
        </header>
        {showHeaderWallet && !authLoading && <header className="hidden justify-end border-b border-slate-200 bg-white px-5 py-2 lg:flex" aria-label="Wallet controls"><HeaderWallet signedIn={!!userId} wallet={wallet} /></header>}

        {/* Page content */}
        <div className="w-full">{children}</div>
      </main>
      {showMobileNav && <Suspense fallback={null}><MobileTabBar /></Suspense>}
      <LearnerModeKeeper />
    </div>
  );
}

function HeaderWallet({ signedIn, wallet }: { signedIn: boolean; wallet: WalletSnapshot | null | undefined }) {
  const button = "inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 text-xs font-bold text-slate-900 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";
  if (!signedIn) return <Link href={WELCOME_COINS_AUTH} className={button} aria-label="Sign in to claim your welcome coins"><Coins className="h-4 w-4" aria-hidden />Welcome coins</Link>;
  const balance = wallet ? wallet.balance.purchased + wallet.balance.promotional : null;
  const rechargeOpen = !!(wallet?.checkout && wallet.plans.length);
  return (
    <div className="inline-flex items-center gap-1" aria-label="Wallet">
      <Link href="/dashboard/wallet" className={button} aria-label={balance === null ? "Open wallet" : `${balance} available coins. Open wallet`}><Coins className="h-4 w-4" aria-hidden /><span aria-live="polite">{balance === null ? "Wallet" : balance}</span></Link>
      <Link href="/dashboard/wallet#recharge-h" className={button} aria-label={rechargeOpen ? "Add coins" : "Recharge is closed. Open wallet"} title={rechargeOpen ? "Add coins" : "Recharge is closed"}><Plus className="h-4 w-4" aria-hidden /></Link>
    </div>
  );
}

/**
 * The page renders once, in place: only the parts that read the query string (sidebar, login link,
 * bottom bar) sit in their own Suspense boundaries. Wrapping the whole page in one boundary used to
 * ship every public page twice in the HTML (fallback copy plus streamed copy).
 */
export default function DashboardShell({ children, walletOpen = false }: { children: React.ReactNode; publicContent?: boolean; walletOpen?: boolean }) {
  return <><DashboardShellContent walletOpen={walletOpen}>{children}</DashboardShellContent></>;
}
