"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getProfile } from "@/lib/profile";

/** Same event the profile modal dispatches after a save (kept here to avoid importing the modal). */
const PROFILE_UPDATED_EVENT = "defence_pathshala_targets_updated";

/** The learner's profile name, falling back to their email handle until the profile loads. */
export function useProfileName(user: User | null | undefined): string {
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    if (!user) return;
    let active = true;
    getProfile().then((p) => { if (active) setName(p.full_name?.trim() || null); }).catch(() => {});
    const onUpdate = (e: Event) => {
      const next = (e as CustomEvent<{ full_name?: string }>).detail?.full_name;
      if (next) setName(next);
    };
    window.addEventListener(PROFILE_UPDATED_EVENT, onUpdate);
    return () => { active = false; window.removeEventListener(PROFILE_UPDATED_EVENT, onUpdate); };
  }, [user]);
  if (!user) return "";
  return name || user.email?.split("@")[0] || "Aspirant";
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "DP";
}
