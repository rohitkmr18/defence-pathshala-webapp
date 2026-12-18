"use client";
import { Download } from "lucide-react";
export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-extrabold text-white">
      <Download aria-hidden className="size-4" /> Save as PDF
    </button>
  );
}
