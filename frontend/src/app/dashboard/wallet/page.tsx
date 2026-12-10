import { notFound, redirect } from "next/navigation";
import { localWalletEnabled } from "@/lib/wallet/local-config";
import { walletUser } from "@/lib/wallet/server";
import WalletReviewClient from "./wallet-review-client";

export const dynamic = "force-dynamic";
export default async function WalletReviewPage() {
  if (!localWalletEnabled()) notFound();
  if (!await walletUser()) redirect("/auth/login?next=%2Fdashboard%2Fwallet");
  return <WalletReviewClient />;
}
