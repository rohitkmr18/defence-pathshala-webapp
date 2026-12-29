"use client";

import { useState } from "react";
import Link from "@/components/common/AppLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { authUrl } from "@/lib/auth-redirect";
import {
  LayoutDashboard, Radar, Crosshair, ClipboardCheck, Vault, Newspaper, Library, Shield, GraduationCap, PenLine,
  ChevronLeft, ChevronRight, Coins, LogIn, LogOut, X, RefreshCw, UserPen, Wallet,
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import EditTargetModal from "@/components/dashboard/EditTargetModal";
import ExamModeSwitcher from "./ExamModeSwitcher";
import { rememberExamMode, useActivePaper, useRememberedExamMode, withPaper } from "@/lib/learner-mode";
import { initialsOf, useProfileName } from "@/lib/use-profile-name";
import DPLogo from "@/components/common/DPLogo";
import { useShowCapfPaper2 } from "@/lib/capf-paper2-audience";
import { LEARN_ON } from "@/lib/learn/mode";

type NavKey = "command" | "decode" | "pyqs" | "capf2" | "courses" | "drill" | "mocks" | "mistakes" | "ca" | "library" | "wallet" | "admin" | "monetisation";
type NavItem = { key: NavKey; name: string; href: string; icon: typeof LayoutDashboard; keepPaper?: boolean };

const TRAIN: NavItem[] = [
  { key: "command", name: "Command Centre", href: "/dashboard", icon: LayoutDashboard, keepPaper: true },
  { key: "decode", name: "Decode", href: "/dashboard/question-bank", icon: Radar, keepPaper: true },
  { key: "drill", name: "Drill", href: "/dashboard/practice", icon: Crosshair, keepPaper: true },
  { key: "mocks", name: "Mocks", href: "/mock-tests", icon: ClipboardCheck },
  { key: "mistakes", name: "Mistakes Vault", href: "/dashboard/mistakes", icon: Vault },
];
/** Learn pilot: one "PYQs" entry for Drill and Decode, and a Learn group led by Courses. */
export const LEARN_PILOT = LEARN_ON;
const PILOT_TRAIN: NavItem[] = [
  TRAIN[0],
  { key: "pyqs", name: "Explore PYQs", href: "/dashboard/practice", icon: Crosshair, keepPaper: true },
  { key: "capf2", name: "CAPF Paper II", href: "/dashboard/capf-paper-2", icon: PenLine },
  TRAIN[4],
];
/** Paid products sit together, apart from the free practice tools. */
const PILOT_PREMIUM: NavItem[] = [
  { key: "courses", name: "Courses", href: "/learn/courses", icon: GraduationCap },
  TRAIN[3],
];
/** Active state for the merged PYQs entry: Drill and Decode both belong to it. */
export const navMatches = (item: NavKey, current: NavKey | null) =>
  item === current || (item === "pyqs" && (current === "decode" || current === "drill"));
const READ: NavItem[] = [
  { key: "ca", name: "Current Affairs", href: "/current-affairs", icon: Newspaper },
  { key: "library", name: "Library", href: "/library", icon: Library },
];

/** Which nav item a path belongs to. DP mocks opened from Drill still count as Mocks. */
export function activeNavKey(pathname: string, params: URLSearchParams): NavKey | null {
  const under = (p: string) => pathname === p || pathname.startsWith(`${p}/`);
  if (pathname === "/afcat/dashboard") return "command";
  if (under("/mock-tests") || under("/mock") || under("/afcat")
    || (pathname === "/dashboard/practice" && params.get("mode") === "full_paper" && params.get("fp") === "dp")) return "mocks";
  if (under("/dashboard/wallet")) return "wallet";
  if (under("/admin/monetisation")) return "monetisation";
  if (under("/dashboard/question-bank")) return "decode";
  if (under("/learn/courses")) return "courses";
  if (under("/dashboard/capf-paper-2")) return "capf2";
  if (under("/dashboard/practice")) return "drill";
  if (under("/dashboard/mistakes")) return "mistakes";
  if (under("/dashboard/admin")) return "admin";
  if (pathname === "/dashboard") return "command";
  if (under("/current-affairs") || under("/dashboard/current-affairs")) return "ca";
  if (under("/library") || under("/learn")) return "library";
  return null;
}

interface SidebarProps {
  collapsed?: boolean;
  mobile?: boolean;
  closeMobile?: () => void;
  setCollapsed?: (value: boolean) => void;
  user?: SupabaseUser | null;
  canManageDataset?: boolean;
  walletOpen?: boolean;
}

export default function DashboardSidebar({ collapsed = false, mobile = false, closeMobile, setCollapsed, user, canManageDataset, walletOpen = false }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const loginHref = authUrl("/auth/login", `${pathname}${searchParams.size ? `?${searchParams}` : ""}`);
  const router = useRouter();
  const activePaper = useActivePaper();
  const afcatMode = useRememberedExamMode() === "afcat" || pathname === "/afcat/dashboard";
  const name = useProfileName(user);
  const [editOpen, setEditOpen] = useState(false);
  const wide = !collapsed || mobile;
  const current = activeNavKey(pathname, new URLSearchParams(searchParams.toString()));

  const capf2 = useShowCapfPaper2();
  const train: NavItem[] = (LEARN_PILOT ? PILOT_TRAIN : TRAIN).filter((i) => i.key !== "capf2" || capf2);
  const read: NavItem[] = READ;
  if (walletOpen) train.push({ key: "wallet", name: "Wallet", href: "/dashboard/wallet", icon: Wallet });
  if (canManageDataset) {
    train.push({ key: "admin", name: "Admin Dataset Sync", href: "/dashboard/admin", icon: RefreshCw });
    if (walletOpen) train.push({ key: "monetisation", name: "Monetisation", href: "/admin/monetisation", icon: Coins });
  }

  async function handleSignOut() {
    await createClient().auth.signOut();
    closeMobile?.();
    router.push("/");
    router.refresh();
  }

  const group = (label: string, items: NavItem[]) => (
    <div>
      {wide && <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">{label}</p>}
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = navMatches(item.key, current);
          return (
            <Link key={item.key} href={item.key === "command" && afcatMode ? "/afcat/dashboard" : item.keepPaper ? withPaper(item.href, activePaper) : item.href}
              onClick={() => closeMobile?.()} title={wide ? undefined : item.name} aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                active ? "bg-white/[0.08] font-bold text-white" : "font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white"}`}>
              {active && <span aria-hidden className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-brass" />}
              <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-brass-soft" : "text-slate-400 group-hover:text-slate-200"}`} aria-hidden />
              {wide && <span>{item.name}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <aside className={`${mobile ? "w-72" : collapsed ? "w-[72px]" : "w-64"} ${mobile ? "flex" : "hidden lg:flex"} sticky top-0 h-screen shrink-0 flex-col border-r border-white/5 bg-ink text-white transition-[width] duration-300 ease-out`}>
      {/* Brand */}
      <div className="relative flex items-center justify-between border-b border-white/5 px-4 py-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Defence Pathshala home">
          <DPLogo className="h-9 w-auto" />
          {wide && (
            <span className="leading-tight">
              <span className="block text-sm font-extrabold tracking-tight">Defence Pathshala</span>
              <span className="block whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-brass-soft">PYQ · Mocks · Debrief</span>
            </span>
          )}
        </Link>
        {mobile ? (
          <button onClick={closeMobile} className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/10" aria-label="Close navigation">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={() => setCollapsed?.(!collapsed)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Exam switcher */}
      <div className="border-b border-white/5 px-3 py-3">
        {wide ? <ExamModeSwitcher tone="dark" /> : (
          <Link href="/afcat/dashboard" onClick={() => rememberExamMode("afcat")} title="AFCAT exam mode" className="block rounded-lg bg-white/10 px-2 py-2 text-center text-xs font-bold text-white">AF</Link>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {group(LEARN_PILOT ? "Practise · free" : "Train", train)}
        {LEARN_PILOT && group("Premium", PILOT_PREMIUM)}
        {group(LEARN_PILOT ? "Read · free" : "Read", read)}
      </nav>

      <nav aria-label="Secondary navigation" className="border-t border-white/5 px-3 py-2">
        <Link href="/about" onClick={() => closeMobile?.()} title={wide ? undefined : "About"}
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${pathname === "/about" ? "text-white" : "text-slate-400 hover:text-white"}`}>
          <Shield className="h-[18px] w-[18px] shrink-0" aria-hidden />{wide && "About"}
        </Link>
      </nav>

      {/* Account */}
      <div className="border-t border-white/5 p-3">
        {user ? (
          <div className={`flex items-center gap-2.5 rounded-xl ${wide ? "bg-white/[0.04] p-2.5" : "flex-col"}`}>
            <span title={wide ? undefined : name} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brass to-brass-soft text-xs font-black text-ink">{initialsOf(name)}</span>
            {wide && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{name}</span>
                <span className="block truncate text-[11px] text-slate-400">{user.email}</span>
              </span>
            )}
            <span className={`flex ${wide ? "gap-1" : "flex-col gap-1.5"}`}>
              <button type="button" onClick={() => setEditOpen(true)} title="Profile & targets" aria-label="Edit profile and target exams"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"><UserPen className="h-4 w-4" /></button>
              <button type="button" onClick={handleSignOut} title="Sign out" aria-label="Sign out"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-red-500/15 hover:text-red-300"><LogOut className="h-4 w-4" /></button>
            </span>
          </div>
        ) : (
          <Link href={loginHref} title={wide ? undefined : "Log in"}
            className="flex items-center justify-center gap-2 rounded-xl bg-brass px-3 py-2.5 text-sm font-bold text-ink transition hover:bg-brass-soft">
            <LogIn className="h-4 w-4" />{wide && "Log in to save progress"}
          </Link>
        )}
      </div>

      {user && <EditTargetModal isOpen={editOpen} onClose={() => setEditOpen(false)} />}
    </aside>
  );
}
