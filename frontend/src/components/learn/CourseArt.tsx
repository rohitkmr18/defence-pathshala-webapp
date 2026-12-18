import type { CatalogueCourse } from "@/lib/learn/catalogue";

/** Restrained subject artwork: a physics wave and lens, or a biology helix. No stock images. */
export default function CourseArt({ course, className = "" }: { course: CatalogueCourse; className?: string }) {
  const physics = course.sku === "physics";
  return (
    <div
      aria-hidden
      className={`relative isolate overflow-hidden ${physics ? "bg-[radial-gradient(120%_90%_at_85%_10%,#285ff2_0%,#16294a_45%,#0a1628_100%)]" : "bg-[radial-gradient(120%_90%_at_85%_10%,#0f766e_0%,#103a3a_45%,#0a1628_100%)]"} ${className}`}
    >
      <div className="dp-blueprint absolute inset-0" />
      <svg viewBox="0 0 400 225" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        {physics ? (
          <g fill="none" strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M-10 ${150 - i * 14} C 60 ${90 - i * 14}, 110 ${210 - i * 14}, 180 ${150 - i * 14} S 300 ${90 - i * 14}, 410 ${150 - i * 14}`} stroke="#e3c766" strokeOpacity={0.55 - i * 0.12} strokeWidth={1.6} />
            ))}
            <ellipse cx="300" cy="78" rx="14" ry="46" stroke="#ffffff" strokeOpacity=".55" strokeWidth="1.5" />
            <path d="M200 52 L300 78 L392 112 M200 104 L300 78 L392 44" stroke="#ffffff" strokeOpacity=".35" strokeWidth="1.2" />
          </g>
        ) : (
          <g fill="none" strokeLinecap="round">
            {Array.from({ length: 14 }).map((_, i) => {
              const x = 150 + i * 18;
              const y1 = 112 + Math.sin(i * 0.75) * 58;
              const y2 = 112 - Math.sin(i * 0.75) * 58;
              return <line key={i} x1={x} y1={y1} x2={x} y2={y2} stroke="#ffffff" strokeOpacity=".28" strokeWidth="1.4" />;
            })}
            <path d={`M150 112 ${Array.from({ length: 14 }).map((_, i) => `L${150 + i * 18} ${112 + Math.sin(i * 0.75) * 58}`).join(" ")}`} stroke="#e3c766" strokeOpacity=".75" strokeWidth="2" />
            <path d={`M150 112 ${Array.from({ length: 14 }).map((_, i) => `L${150 + i * 18} ${112 - Math.sin(i * 0.75) * 58}`).join(" ")}`} stroke="#5eead4" strokeOpacity=".7" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
}
