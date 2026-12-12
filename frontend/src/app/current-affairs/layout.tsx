import type { Metadata } from "next";
import DashboardShell from "@/components/layout/DashboardShell";
import { walletEnabled } from "@/lib/wallet/config";
import { pageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Daily Current Affairs for Defence Exams: News & Quiz",
  description:
    "Read daily current affairs for CDS, CAPF, AFCAT and NDA. Revise the latest exam-relevant headlines, try the quiz with explanations and practise linked PYQs.",
  path: "/current-affairs",
});

export default function CurrentAffairsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell publicContent walletOpen={walletEnabled()}>{children}</DashboardShell>;
}
