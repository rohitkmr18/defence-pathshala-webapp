import DashboardShell from "@/components/layout/DashboardShell";
import { walletEnabled } from "@/lib/wallet/config";

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell publicContent walletOpen={walletEnabled()}>{children}</DashboardShell>;
}
