import DashboardShell from "@/components/layout/DashboardShell";

/** Same signed-in shell as the dashboard; public content still renders before hydration. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardShell publicContent>{children}</DashboardShell>;
}
