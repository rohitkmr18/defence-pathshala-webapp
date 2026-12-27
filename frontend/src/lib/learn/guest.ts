import { cookies } from "next/headers";

/**
 * No session cookie means a signed-out visitor, so the shop front can be in the first HTML:
 * faster for them, and readable by search engines and AI crawlers that run no scripts.
 */
export const signedOut = async () => !(await cookies()).getAll().some((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name));
