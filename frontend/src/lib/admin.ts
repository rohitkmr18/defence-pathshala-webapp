import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

type AdminAccess =
  | { isAdmin: true; user: User; accessToken: string; supabase: Awaited<ReturnType<typeof createClient>> }
  | { isAdmin: false; user: User | null };

export async function checkIsAdmin(): Promise<AdminAccess> {
  let user: User | null = null;
  try {
    const supabase = await createClient();
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    const accessToken = session?.access_token;
    if (sessionError || !accessToken) return { isAdmin: false, user: null };

    // Verify the same token this request can forward to the dataset backend.
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data.user?.id || data.user.role !== "authenticated" || data.user.is_anonymous) {
      return { isAdmin: false, user: null };
    }
    user = data.user;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profileError && profile?.role === "admin") {
      return { isAdmin: true, user, accessToken, supabase };
    }
  } catch {
    // Authentication or role lookups may fail during upstream outages.
  }
  return { isAdmin: false, user };
}

export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  return origin === new URL(request.url).origin && (!fetchSite || fetchSite === "same-origin");
}
