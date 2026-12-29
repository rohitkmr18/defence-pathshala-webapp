"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSharedProfile } from "@/lib/profile";

/**
 * Who sees CAPF Paper II in navigation: guests (not signed in, or not yet onboarded) and
 * learners whose targets include CAPF. Everyone else, such as NDA or CDS-only learners,
 * keeps a clean PYQs page. Starts hidden so nothing flashes for those learners.
 */
export function useShowCapfPaper2(): boolean {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      const { data } = await createClient().auth.getUser();
      if (!data.user || data.user.is_anonymous) return live && setShow(true);
      try {
        const targets = (await getSharedProfile(data.user.id)).target_exams ?? [];
        if (live) setShow(targets.length === 0 || targets.some((e) => e.toUpperCase().includes("CAPF")));
      } catch {
        /* keep hidden when the profile can't be read */
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  return show;
}
