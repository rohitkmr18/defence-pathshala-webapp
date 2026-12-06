import DashboardShell from "@/components/layout/DashboardShell";
import PublicFooter from "@/components/public/PublicFooter";

/** PYQ archive pages live inside the app shell like Exams and Library; content renders before hydration. */
export default function PyqsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell publicContent>
      <div className="flex min-h-screen flex-col bg-field">
        <div className="flex-1">{children}</div>
        <PublicFooter />
      </div>
    </DashboardShell>
  );
}
