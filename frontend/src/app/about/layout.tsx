import type { Metadata } from "next";
import DashboardShell from "@/components/layout/DashboardShell";
import { walletEnabled } from "@/lib/wallet/config";
import { pageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = pageMetadata({
  title: "About Us | The Team Behind Defence Pathshala",
  description:
    "Who builds Defence Pathshala, how decoded PYQs, mocks and debriefs help CDS, AFCAT, NDA and CAPF aspirants, and how to reach us for doubts.",
  path: "/about",
});

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell publicContent walletOpen={walletEnabled()}>{children}</DashboardShell>;
}
