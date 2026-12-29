import type { Profile } from "@/lib/profile/types";

export type { Profile };

export async function getProfile(): Promise<Profile> {
  const res = await fetch("/api/profile", {
    credentials: "include",
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to load profile")
  }

  return res.json()
}

const SHARED_PROFILE_MS = 5 * 60_000;
let shared: { userId: string; at: number; read: Promise<Profile> } | null = null;

/**
 * The profile for navigation labels. The sidebar, phone drawer and user menu all ask for it on every
 * page, so they share one read per signed-in user for a few minutes. Saving the profile clears it.
 * Screens that edit the profile use getProfile(), which always reads fresh.
 */
export function getSharedProfile(userId: string): Promise<Profile> {
  if (shared?.userId === userId && Date.now() - shared.at < SHARED_PROFILE_MS) return shared.read;
  const entry = { userId, at: Date.now(), read: getProfile() };
  shared = entry;
  entry.read.catch(() => { if (shared === entry) shared = null; });
  return entry.read;
}

export async function updateProfile(
  payload: Partial<Profile>
): Promise<Profile> {
  shared = null;
  const res = await fetch("/api/profile", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error("Failed to update profile")
  }

  // Drop any read that started while the save was still in flight.
  shared = null;
  return res.json()
}
