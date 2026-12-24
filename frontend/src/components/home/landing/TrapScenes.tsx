/**
 * Three small lesson scenes, drawn in code so they stay sharp on every screen and cost no image
 * download. Each has two states: the question, and the idea that settles it (`solved`).
 */
const label = "fill-slate-300 text-[12px] font-medium";
const fade = "transition-opacity duration-500";

export function MotionGraphScene({ solved }: { solved: boolean }) {
  // 3 s across and 4 m/s up: 60 units per second, 28 units per m/s.
  return (
    <svg viewBox="0 0 320 170" className="h-full w-full" aria-hidden>
      <g stroke="#ffffff" strokeOpacity=".08">{[1, 2, 3, 4].map((v) => <line key={v} x1="70" x2="290" y1={140 - v * 28} y2={140 - v * 28} />)}</g>
      <path d="M70 140 L250 28 L250 140 Z" fill="#e3c766" fillOpacity=".28" className={`dp-wipe ${solved ? "dp-wipe-on" : ""}`} />
      <path d="M70 18 V140 H296" fill="none" stroke="#cbd5e1" strokeOpacity=".6" strokeWidth="1.5" />
      <path d="M70 28 H250 V140" fill="none" stroke="#cbd5e1" strokeOpacity=".4" strokeDasharray="3 4" />
      <path d="M70 140 L250 28" stroke="#e3c766" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="250" cy="28" r="5.5" fill="#e3c766" />
      <text x="60" y="32" textAnchor="end" className={label}>4 m/s</text>
      <text x="60" y="144" textAnchor="end" className={label}>0</text>
      <text x="250" y="158" textAnchor="middle" className={label}>3 s</text>
      <g className={`${fade} ${solved ? "opacity-100 delay-300" : "opacity-0"}`}>
        <text x="188" y="112" textAnchor="middle" className="fill-white text-[13px] font-semibold">area = ½ × 3 × 4</text>
      </g>
    </svg>
  );
}

export function RedoxScene({ solved }: { solved: boolean }) {
  return (
    <svg viewBox="0 0 320 170" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="dp-zn" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#f1f5f9" /><stop offset="1" stopColor="#64748b" /></radialGradient>
        <radialGradient id="dp-cu-ion" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#93c5fd" /><stop offset="1" stopColor="#1e40af" /></radialGradient>
        <radialGradient id="dp-cu" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fdba74" /><stop offset="1" stopColor="#b45309" /></radialGradient>
      </defs>
      <path d="M128 78 C 145 52, 175 52, 192 78" fill="none" stroke="#67e8f9" strokeOpacity=".5" strokeDasharray="3 5" />
      <circle cx="90" cy="86" r="40" fill="url(#dp-zn)" />
      <circle cx="230" cy="86" r="40" fill="url(#dp-cu-ion)" />
      <circle cx="230" cy="86" r="40" fill="url(#dp-cu)" className={`${fade} ${solved ? "opacity-100 delay-500" : "opacity-0"}`} />
      <text x="90" y="92" textAnchor="middle" className="fill-ink text-[17px] font-semibold">{solved ? "Zn²⁺" : "Zn"}</text>
      <text x="230" y="92" textAnchor="middle" className="fill-white text-[17px] font-semibold">{solved ? "Cu" : "Cu²⁺"}</text>
      {[62, 108].map((y, i) => (
        <circle key={y} cx="122" cy={y} r="6" fill="#67e8f9" className="transition-transform duration-700 ease-out" style={{ transform: solved ? "translateX(76px)" : "none", transitionDelay: `${i * 120}ms` }} />
      ))}
      <text x="90" y="150" textAnchor="middle" className={label}>loses 2 electrons</text>
      <text x="230" y="150" textAnchor="middle" className={label}>gains 2 electrons</text>
    </svg>
  );
}

export function CirculationScene({ solved }: { solved: boolean }) {
  const poor = "#60a5fa", rich = "#fb7185";
  return (
    <svg viewBox="-10 0 356 170" className="h-full w-full overflow-visible" aria-hidden>
      <g fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M205 27 H250 V80 H180" stroke={rich} />
        <path d="M180 92 H250 V143 H205" stroke={rich} />
        <path d="M115 143 H70 V92 H140" stroke={poor} />
        <path d="M140 80 H70 V27 H115" stroke={poor} />
        <path d="M140 80 H70 V27 H115" stroke="#93c5fd" strokeWidth="8" strokeOpacity=".55" className={`${fade} ${solved ? "opacity-100" : "opacity-0"}`} />
      </g>
      {[["Lungs", 27], ["Body", 143]].map(([t, y]) => (
        <g key={t}>
          <rect x="115" y={(y as number) - 15} width="90" height="30" rx="9" fill="#16294a" stroke="#ffffff" strokeOpacity=".22" />
          <text x="160" y={(y as number) + 4.5} textAnchor="middle" className="fill-white text-[13px] font-semibold">{t}</text>
        </g>
      ))}
      <path d="M160 113 C 128 92, 134 66, 150 68 C 156 69, 159 73, 160 77 C 161 73, 164 69, 170 68 C 186 66, 192 92, 160 113 Z" fill="#f43f5e" />
      <text x="160" y="92" textAnchor="middle" className="fill-white text-[11px] font-semibold">Heart</text>
      <g className={`${fade} ${solved ? "opacity-100 delay-200" : "opacity-0"}`}>
        <text x="62" y="50" textAnchor="end" className="fill-white text-[11px] font-semibold">Pulmonary</text>
        <text x="62" y="64" textAnchor="end" className="fill-white text-[11px] font-semibold">artery</text>
      </g>
      <g className={label}>
        <circle cx="262" cy="118" r="4" fill={poor} /><text x="271" y="122">oxygen-poor</text>
        <circle cx="262" cy="136" r="4" fill={rich} /><text x="271" y="140">oxygen-rich</text>
      </g>
    </svg>
  );
}
