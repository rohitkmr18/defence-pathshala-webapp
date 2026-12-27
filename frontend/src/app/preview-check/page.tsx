import SheetReader from "@/components/learn/SheetReader";
import CheckCourses from "./CheckCourses";

export const metadata = { title: "PR 320 preview check", robots: { index: false, follow: false } };

/** Test build only. Never merged: previews hide the course pages, so their changed parts are shown here. */
export default function Page() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 p-4">
      <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">Test page for PR 320 only. The course cards are the real ones. The sheet below uses sample pages. Course pages: {["physics", "chemistry", "biology"].map((x) => <a key={x} href={`/preview-check/${x}`} className="mr-3 inline-block py-1 font-bold capitalize text-blue-700 underline">{x}</a>)}</p>
      <section className="max-w-2xl space-y-3">
        <h2 className="text-xl font-black text-ink">Revision sheet reader</h2>
        <SheetReader pages={[1, 2, 3].map((n) => `/learn/catalogue/physics/page-${n}.webp`)} title="Sample" numbered />
      </section>
      <CheckCourses />
    </main>
  );
}
