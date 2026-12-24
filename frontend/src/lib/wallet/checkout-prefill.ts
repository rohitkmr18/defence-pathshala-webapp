import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Razorpay opens on a contact form unless it is prefilled. Send only the signed-in learner's own
 * verified e-mail and profile name, so they reach the payment methods sooner. Display only:
 * Razorpay may still ask for a phone number, and the learner can edit both fields.
 * Shared by coin recharges and DP Learn courses.
 */
export async function checkoutPrefill(
  admin: () => Pick<SupabaseClient, "from">,
  user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> },
): Promise<{ email?: string; name?: string }> {
  const email = typeof user.email === "string" && user.email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email) ? user.email : undefined;
  let stored: unknown = null;
  try {
    const { data } = await admin().from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    stored = data?.full_name;
  } catch { /* A missing name never blocks checkout. */ }
  const raw = [stored, user.user_metadata?.full_name, user.user_metadata?.name].find((v) => typeof v === "string" && v.trim());
  const name = typeof raw === "string" ? raw.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60) : "";
  return { ...(email ? { email } : {}), ...(name ? { name } : {}) };
}
