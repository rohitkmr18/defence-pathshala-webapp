import type { HomeProof } from "@/lib/home-insights";
import { CountUp } from "./motion";

/** Live numbers from the question bank and mock tables. Hidden entirely if the data is unavailable. */
export default function ProofStrip({ proof }: { proof: HomeProof | null }) {
  if (!proof) return null;
  const items = [
    { value: proof.totalPyqs, suffix: "", label: "Previous year questions", sub: "solved, tagged and verified" },
    { value: proof.lastYear - proof.firstYear + 1, suffix: " yrs", label: `Of UPSC papers`, sub: `${proof.firstYear} to ${proof.lastYear} archive` },
    { value: proof.topics, suffix: "", label: "Syllabus topics mapped", sub: "every question tagged to one" },
    ...(proof.dpMocks ? [{ value: proof.dpMocks, suffix: "", label: "Original full mocks", sub: "CDS, CAPF AC and AFCAT" }] : []),
  ];
  return (
    <section aria-label="Defence Pathshala in numbers" className="relative border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-2 divide-slate-200 px-4 sm:px-6 lg:grid-cols-4 lg:divide-x">
        {items.map((item, i) => (
          <div key={item.label} className={`px-3 py-7 sm:px-6 sm:py-9 ${i % 2 === 1 ? "border-l border-slate-200 lg:border-l-0" : ""} ${i >= 2 ? "border-t border-slate-200 lg:border-t-0" : ""}`}>
            <p className="text-3xl font-black tabular-nums tracking-tight text-ink sm:text-4xl">
              <CountUp value={item.value} suffix={item.suffix} />
            </p>
            <p className="mt-1.5 text-sm font-bold text-slate-800">{item.label}</p>
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">{item.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
