import { safeAuthNext } from "./auth-redirect";
import { PYQ_HISTORY_PATH } from "./pyq-practice-pilot";

/** Search params are already decoded. Never decode an entire nested return URL. */
export function safeLearningReturn(value: string | null | undefined, fallback = "/dashboard/practice"): string {
  const safe = safeAuthNext(value);
  if (safe === "/dashboard" && value !== "/dashboard") return fallback;
  const path = safe.split(/[?#]/)[0];
  return (path === "/current-affairs" || /^\/current-affairs\/\d{4}-\d{2}-\d{2}$/.test(path)) || path === PYQ_HISTORY_PATH || path === "/dashboard" || path === "/dashboard/question-bank" || path === "/dashboard/practice" || path === "/dashboard/mistakes"
    ? safe : fallback;
}

/** Attempt URLs keep the session in charge of the mobile bottom interaction zone (`dp-active-attempt`).
 * This also covers their inline debrief; the shell styling returns when leaving the route.
 */
export function showGlobalMobileNav(pathname: string): boolean {
  const path = pathname.split(/[?#]/)[0];
  return !["/dashboard/practice/session", "/dashboard/practice/full-paper", "/pyq"].some(
    attempt => path === attempt || path.startsWith(`${attempt}/`)
  );
}
