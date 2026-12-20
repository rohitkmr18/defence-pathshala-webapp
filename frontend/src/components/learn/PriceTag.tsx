"use client";
import { courseOffer, offerEndLabel, rupees } from "@/lib/learn/catalogue";

/** The course price, with the original price struck out only while a genuine launch offer runs. */
export default function PriceTag({ paise, className = "", light = false, compact = false }: { paise: number; className?: string; light?: boolean; compact?: boolean }) {
  const offer = courseOffer(paise);
  return (
    <span className={className}>
      {offer && <s className={`mr-1.5 text-[0.55em] font-bold ${light ? "text-slate-400" : "text-slate-500"}`} aria-label={`Was ${rupees(offer.mrpPaise)}`}>{rupees(offer.mrpPaise)}</s>}
      {rupees(paise)}
      {offer && !compact && (
        <span className={`ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[11px] font-extrabold ${light ? "bg-brass-soft text-ink" : "bg-emerald-100 text-emerald-800"}`}>
          {offer.percentOff}% off till {offerEndLabel(offer.endsOn)}
        </span>
      )}
    </span>
  );
}
