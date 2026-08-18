import { NextResponse } from "next/server";

/** Auth.js client expects a provider-id map, not a custom list. */
export async function GET() {
  return NextResponse.json({
    credentials: {
      id: "credentials",
      name: "Email",
      type: "credentials",
      signinUrl: "/api/auth/signin/credentials",
      callbackUrl: "/api/auth/callback/credentials",
    },
  });
}
