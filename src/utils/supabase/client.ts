import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicConfig } from "@/utils/supabase/env";

export function createClient() {
  const { url, key, configured } = supabasePublicConfig();
  if (!configured) {
    throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / PUBLISHABLE_KEY).");
  }
  return createBrowserClient(url, key);
}
