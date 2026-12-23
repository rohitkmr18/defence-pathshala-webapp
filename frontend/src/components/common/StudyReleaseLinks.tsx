import Link from "next/link";
import { BookOpenCheck, ClipboardCheck, FileText, PlayCircle } from "lucide-react";
import { learnGatewayEnv, learnMode } from "@/lib/learn/mode";
import { capfP2Allowed, capfP2Rollout } from "@/lib/capf-p2-rollout";

const courseSubjects = [
  { slug: "physics", name: "Physics" },
  { slug: "chemistry", name: "Chemistry" },
  { slug: "biology", name: "Biology" },
] as const;

const courseTools = [
  { Icon: PlayCircle, name: "Animated lessons", detail: "See how the concept works." },
  { Icon: FileText, name: "Revision sheets", detail: "Review key ideas before practice." },
  { Icon: ClipboardCheck, name: "Lesson quizzes", detail: "Test what you can apply." },
] as const;

function coursesAvailable() {
  if (learnMode() !== "live" || process.env.LEARN_LIVE_CHECKOUT_ENABLED !== "true") return false;
  const gateway = learnGatewayEnv("live");
  return Boolean(gateway?.RAZORPAY_KEY_SECRET && gateway.RAZORPAY_WEBHOOK_SECRET);
}

function CoursesEntry({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-labelledby="study-courses-heading" className={compact ? "mb-6" : "mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14"}>
      <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-slate-50 p-5 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-800">Physics · Chemistry · Biology</p>
        <h2 id="study-courses-heading" className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Defence exam science courses</h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-700">See tricky concepts in motion, revise what matters, then try a quiz before moving on.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {courseTools.map(({ Icon, name, detail }) => (
            <li key={name} className="rounded-xl border border-slate-200 bg-white p-3.5">
              <Icon className="mb-2 h-5 w-5 text-blue-700" aria-hidden="true" />
              <strong className="block text-sm text-slate-900">{name}</strong>
              <p className="mt-1 text-sm text-slate-600">{detail}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link href="/learn/courses" className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800">Explore science courses</Link>
          {courseSubjects.map(({ slug, name }) => (
            <Link key={slug} href={`/learn/courses/${slug}`} className="rounded-md px-1 py-2 text-sm font-semibold text-blue-800 underline underline-offset-4">{name} course</Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function CapfEvaluationEntry({ compact = false }: { compact?: boolean }) {
  return (
    <section aria-labelledby="study-capf-evaluation-heading" className={compact ? "mt-6" : "mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12"}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-200 bg-violet-50 p-5 sm:p-6">
        <div className="max-w-xl">
          <BookOpenCheck className="mb-2 h-5 w-5 text-violet-700" aria-hidden="true" />
          <h2 id="study-capf-evaluation-heading" className="text-xl font-black tracking-tight text-slate-950">CAPF Paper II answer evaluation</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">Submit a typed answer or a photo of your handwritten answer. See where you lost marks and what to improve in your next attempt.</p>
        </div>
        <Link href="/dashboard/capf-paper-2?tab=evaluate" className="rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white hover:bg-violet-800">Open CAPF Paper II evaluation</Link>
      </div>
    </section>
  );
}

export function PublicCoursesEntry() {
  return coursesAvailable() ? <CoursesEntry /> : null;
}

export function DashboardCoursesEntry() {
  return coursesAvailable() ? <CoursesEntry compact /> : null;
}

export function PublicCapfEvaluationEntry() {
  return capfP2Rollout() === "public" ? <CapfEvaluationEntry /> : null;
}

export function DashboardCapfEvaluationEntry({ user }: { user: { id: string; is_anonymous?: boolean } }) {
  const mode = capfP2Rollout();
  return capfP2Allowed(mode, user) ? <CapfEvaluationEntry compact /> : null;
}
