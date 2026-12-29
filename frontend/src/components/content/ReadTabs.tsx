import Link from "@/components/common/AppLink";

const TABS = [
  { id: "library", label: "eBooks", href: "/library" },
  { id: "learn", label: "Articles", href: "/learn" },
] as const;

/** Library and Learn are one "Read" area: eBooks and articles side by side. */
export default function ReadTabs({ active }: { active: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Read" className="inline-flex gap-1 rounded-xl border border-white/10 bg-white/[0.05] p-1">
      {TABS.map((t) => (
        <Link key={t.id} href={t.href} aria-current={active === t.id ? "page" : undefined}
          className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${active === t.id ? "bg-white text-ink" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
