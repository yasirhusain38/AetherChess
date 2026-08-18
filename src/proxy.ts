import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // NextAuth must return JSON. Do not wrap /api/auth/* in Supabase.
  if (path.startsWith("/api/auth")) {
    return NextResponse.next();
  }
  try {
    return await updateSession(request);
  } catch {
    return NextResponse.next({ request });
  }
}

export const config = {
  matcher: [
    /*
     * Skip static assets, engine WASM, pieces, Next internals, and Auth.js.
     */
    "/((?!_next/static|_next/image|_next/data|favicon.ico|sw.js|manifest.webmanifest|api/auth|engine/|pieces/|icons/|og/|google[^/]*\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|wasm|ico|html)$).*)",
  ],
};
