import { NextResponse } from "next/server";
import { getGoogleAuthUrl } from "@/lib/auth/google";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl = getAppUrl();
  try {
    const { url } = getGoogleAuthUrl();
    return NextResponse.redirect(url);
  } catch (error: unknown) {
    console.error("Google Auth error:", error);
    const message = error instanceof Error ? error.message : "Failed to initiate Google sign-in";
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(message)}`, appUrl)
    );
  }
}
