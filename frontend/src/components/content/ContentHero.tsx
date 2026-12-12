import type { ReactNode } from "react";

/** Shared ink header for content pages (Current Affairs, Library, Learn, Exams, PYQ archive, About). */
export default function ContentHero({ eyebrow, title, lede, children, above }: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  /** Extra content under the lede: actions, chips or stats. */
  children?: ReactNode;
  /** Small row above the eyebrow, such as breadcrumbs or tabs. */
  above?: ReactNode;
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-7">
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
      {above && <div className="mb-4">{above}</div>}
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{`// ${eyebrow}`}</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
      {lede && <p className="dp-description mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">{lede}</p>}
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}
