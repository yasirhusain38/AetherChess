import { NextResponse } from "next/server";
import { supabasePublicConfig } from "@/utils/supabase/env";

export const dynamic = "force-dynamic";

/** Confirms env is present. Does not invent tables or leak the key. */
export async function GET() {
  const { url, configured } = supabasePublicConfig();
  if (!configured) {
    return NextResponse.json({ ok: false, configured: false }, { status: 503 });
  }

  let reachable = false;
  try {
    const { createClient } = await import("@/utils/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase.auth.getUser();
    // No session is still a successful round-trip (user is null, error is null).
    reachable = error == null;
  } catch {
    reachable = false;
  }

  return NextResponse.json({
    ok: configured,
    configured: true,
    reachable,
    url,
  });
}
