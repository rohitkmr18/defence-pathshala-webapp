import Image from "next/image";
import Link from "next/link";

export default function FounderCredibility() {
  return <section className="border-y border-slate-200 bg-white px-4 py-8 sm:px-6">
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-lg ring-4 ring-blue-600/10 sm:h-28 sm:w-28">
        <Image src="/images/rohit-kumar.jpg" alt="Rohit Kumar, founder of Defence Pathshala, in BSF uniform"
          width={224} height={224} className="h-full w-full object-cover" />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-600">Built by Rohit Kumar</h2>
        <p className="mt-2 text-lg font-bold leading-relaxed text-slate-900">CAPF AC AIR 163 | IIT Kanpur | CDS Written Qualified 4×</p>
        <Link href="/about" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-blue-700 underline underline-offset-4">Meet the founder →</Link>
      </div>
    </div>
  </section>;
}
