import DashboardShell from "@/components/layout/DashboardShell";
import { walletEnabled } from "@/lib/wallet/config";

/** Same signed-in shell as the dashboard; public content still renders before hydration. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell publicContent walletOpen={walletEnabled()}>{children}</DashboardShell>;
}
