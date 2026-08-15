/** Shared Supabase public config. Missing env must not crash the chess app. */
export function supabasePublicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  return {
    url,
    key,
    configured: Boolean(url && key),
  };
}
