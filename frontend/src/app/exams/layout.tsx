import DashboardShell from "@/components/layout/DashboardShell";
import { walletEnabled } from "@/lib/wallet/config";

/** Exam guides live inside the app shell; content renders before hydration for search engines. */
export default function ExamsLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell publicContent walletOpen={walletEnabled()}>{children}</DashboardShell>;
}
