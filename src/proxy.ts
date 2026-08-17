import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Skip static assets, engine WASM, pieces, and Next internals.
     */
    "/((?!_next/static|_next/image|_next/data|favicon.ico|sw.js|manifest.webmanifest|engine/|pieces/|icons/|og/|google[^/]*\\.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|wasm|ico|html)$).*)",
  ],
};
