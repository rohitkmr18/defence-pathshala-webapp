import type { SupabaseClient } from "@supabase/supabase-js";

type EmailAuth = Pick<SupabaseClient["auth"], "signInWithOtp" | "verifyOtp">;

export async function requestEmailCode(auth: EmailAuth, email: string) {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("Enter a valid email address.");
  const { error } = await auth.signInWithOtp({ email: normalized, options: { shouldCreateUser: true } });
  if (error) throw error;
  return normalized;
}

export async function verifyEmailCode(auth: EmailAuth, email: string, code: string) {
  const token = code.trim();
  if (!/^\d{6,10}$/.test(token)) throw new Error("Enter the verification code from your email.");
  const { data, error } = await auth.verifyOtp({ email, token, type: "email" });
  if (error) throw error;
  if (!data.session) throw new Error("Sign-in could not be completed. Please request a new code.");
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gail.com": "gmail.com", "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com",
  "gmal.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com",
  "gmaill.com": "gmail.com", "gnail.com": "gmail.com", "gmsil.com": "gmail.com", "gmil.com": "gmail.com",
  "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.con": "yahoo.com", "yahoo.co": "yahoo.com",
  "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "outlok.com": "outlook.com", "outlook.con": "outlook.com",
};

/** Returns a corrected address when the domain is a well-known typo (e.g. gail.com), otherwise null. Never blocks sign-in. */
export function suggestEmailCorrection(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  const at = normalized.lastIndexOf("@");
  if (at < 1) return null;
  const fixed = DOMAIN_TYPOS[normalized.slice(at + 1)];
  return fixed ? `${normalized.slice(0, at)}@${fixed}` : null;
}
