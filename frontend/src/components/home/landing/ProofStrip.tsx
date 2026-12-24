import type { HomeProof } from "@/lib/home-insights";
import { WRAP } from "./ui";

/** Live numbers from the question bank and mock tables. Hidden entirely if the data is unavailable. */
export default function ProofStrip({ proof }: { proof: HomeProof | null }) {
  if (!proof) return null;
  const items = [
    { value: proof.totalPyqs.toLocaleString("en-IN"), label: "previous year questions" },
    { value: `${proof.firstYear}–${String(proof.lastYear).slice(2)}`, label: "UPSC papers, solved" },
    { value: String(proof.topics), label: "syllabus topics tagged" },
    ...(proof.dpMocks ? [{ value: String(proof.dpMocks), label: "original full mocks" }] : []),
  ];
  return (
    <div role="group" aria-label="Defence Pathshala in numbers" className="border-t border-white/10">
      <dl className={`${WRAP} grid grid-cols-2 gap-x-6 gap-y-5 py-7 lg:flex lg:justify-between lg:py-8`}>
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse gap-0.5 sm:flex-row-reverse sm:items-baseline sm:justify-end sm:gap-2.5">
            <dt className="text-[13px] text-slate-400 sm:text-sm">{item.label}</dt>
            <dd className="text-2xl font-semibold tabular-nums tracking-[-0.03em] text-white sm:text-3xl">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
