import type { Profile } from "@/lib/profile/types";

/** Setup answers with the saved profile; welcome_coins is set only when setup granted them just now. */
export type SetupResult = Profile & { welcome_coins?: number };

export type SetupInput = { full_name: string; target_year: string; target_exams: string[] };

/** Single-flight saves: rapid duplicate submits share one request, failures allow retry. */
export function createSetupSaver(fetcher: typeof fetch = fetch) {
  let pending: Promise<SetupResult> | null = null;
  return (input: SetupInput): Promise<SetupResult> => {
    if (pending) return pending;
    pending = (async () => {
      const response = await fetcher("/api/onboarding", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok || result.onboarding_completed !== true) {
        throw new Error(result.error || "Your setup was not saved. Please retry.");
      }
      return result as SetupResult;
    })().finally(() => { pending = null; });
    return pending;
  };
}
