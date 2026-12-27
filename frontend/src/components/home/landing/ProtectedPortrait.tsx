"use client";

import { FOUNDER } from "@/lib/brand";

/**
 * A portrait rendered as a CSS background with a transparent shield on top, so there is
 * no <img> to right-click, long-press, drag, "open image in new tab" or "save image as".
 * (Nothing on the web can stop a screenshot; this removes every built-in open/save route.)
 */
export default function ProtectedPortrait({ className = "", position = "50% 22%", src = FOUNDER.photo, label = `${FOUNDER.name}, founder of Defence Pathshala, in uniform` }: { className?: string; position?: string; src?: string; label?: string }) {
  const block = (e: React.SyntheticEvent) => e.preventDefault();
  return (
    <div
      role="img"
      aria-label={label}
      className={`dp-protected relative overflow-hidden bg-slate-800 bg-cover bg-no-repeat ${className}`}
      style={{ backgroundImage: `url(${src})`, backgroundPosition: position }}
      onContextMenu={block}
      onDragStart={block}
    >
      <div aria-hidden className="dp-protected absolute inset-0" onContextMenu={block} onDragStart={block} />
    </div>
  );
}
