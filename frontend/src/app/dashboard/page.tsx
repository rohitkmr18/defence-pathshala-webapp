import { Suspense } from "react";
import DecodePyqTabs from "@/components/layout/DecodePyqTabs";
import LearnerDashboardOverview from "@/components/dashboard/LearnerDashboardOverview";
import PurchasesCard from "@/components/dashboard/PurchasesCard";
import LoggedOutDashboard from "@/components/dashboard/LoggedOutDashboard";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { getSafeProfile } from "@/lib/profile-server";
import { DashboardCoursesEntry, DashboardCapfEvaluationEntry } from "@/components/common/StudyReleaseLinks";

export const metadata = {
  title: "Dashboard – Defence Pathshala",
  description:
    "Your personal PYQ Intelligence dashboard. Access practice sessions, question bank and analytics.",
};

export default async function DashboardPage() {
  const { profile, user } = await getSafeProfile();

  if (!user) {
    return <LoggedOutDashboard />;
  }

  const displayName =
    profile.full_name ||
    user.email?.split("@")[0] ||
    "Aspirant";
  const firstName = displayName.trim().split(" ")[0] || "Aspirant";

  return (
    <main className="min-h-screen bg-field">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <DecodePyqTabs dashboard />
        <DashboardCoursesEntry />
        <Suspense fallback={<div className="h-52 animate-pulse rounded-3xl border border-slate-200 bg-slate-50" />}>
          <LearnerDashboardOverview
            firstName={firstName}
            targetExams={profile.target_exams || []}
            showSectionals={Boolean(sectionalRuntime())}
          />
        </Suspense>
        <DashboardCapfEvaluationEntry user={user} />
        <div className="mt-6"><PurchasesCard /></div>
      </div>
    </main>
  );
}
