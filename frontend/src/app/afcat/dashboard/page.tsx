import DecodePyqTabs from "@/components/layout/DecodePyqTabs";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import type { Metadata } from "next";
import AfcatDashboardClient from "./AfcatDashboardClient";

export const metadata: Metadata = {
  title: "AFCAT Dashboard – Defence Pathshala",
  description: "Your AFCAT mock scores, section accuracy and weakest topics.",
  robots: { index: false, follow: false },
};

export default function AfcatDashboardPage() {
  return (
    <div className="min-h-screen bg-field text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <DecodePyqTabs dashboard isAfcat />
        <AfcatDashboardClient showSectionals={Boolean(sectionalRuntime())} />
      </div>
    </div>
  );
}
