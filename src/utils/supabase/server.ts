import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabasePublicConfig } from "@/utils/supabase/env";

export async function createClient() {
  const { url, key, configured } = supabasePublicConfig();
  if (!configured) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / PUBLISHABLE_KEY).");
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — middleware refreshes the session.
        }
      },
    },
  });
}
