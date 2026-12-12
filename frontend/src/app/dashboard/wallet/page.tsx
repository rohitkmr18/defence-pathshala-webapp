import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { walletEnabled } from "@/lib/wallet/config";
import { walletUser } from "@/lib/wallet/server";
import WalletClient from "./wallet-client";

export const metadata: Metadata = { title: "Wallet – Defence Pathshala", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function WalletPage() {
  if (!walletEnabled()) notFound();
  if (!(await walletUser())) redirect("/auth/login?next=%2Fdashboard%2Fwallet");
  return <WalletClient />;
}
