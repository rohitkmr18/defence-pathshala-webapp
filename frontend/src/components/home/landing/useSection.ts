"use client";

import { useEffect, useState } from "react";

/** The id of the section the reader is in, out of the ones named (joined by commas), or null while the first screen is still up. */
export function useSection(ids: string): string | null {
  const [at, setAt] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const opening = document.getElementById("opening")?.getBoundingClientRect();
      if (!opening || opening.bottom > innerHeight * 0.45) return setAt(null);
      let now: string | null = null;
      for (const id of ids.split(",")) if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.55) now = id;
      setAt(now);
    };
    const queue = () => { frame ||= requestAnimationFrame(look); };
    look();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(frame); };
  }, [ids]);
  return at;
}
