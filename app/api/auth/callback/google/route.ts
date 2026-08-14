import { NextRequest, NextResponse } from "next/server";
import { handleGoogleCallback } from "@/lib/auth/google";
import { resolveGoogleUser } from "@/lib/auth/account-linker";
import { createSession } from "@/lib/auth/session";
import { getClientIp } from "@/lib/auth/rate-limit";
import { getAppUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const appUrl = getAppUrl();
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    console.error("Google OAuth error from query:", error);
    return NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(error)}`);
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${appUrl}/login?error=${encodeURIComponent("Missing authorization code or state parameter.")}`
    );
  }

  try {
    const ipAddress = getClientIp(req);
    const userAgent = req.headers.get("user-agent");

    // 1. Exchange code & fetch Google profile
    const { profile, tokens } = await handleGoogleCallback(code, state);

    // 2. Link or create user
    const user = await resolveGoogleUser(profile, tokens, ipAddress, userAgent);

    // 3. Create active session and set HTTP-only cookie
    await createSession(user.id, { ipAddress, userAgent });

    // 4. Redirect to dashboard
    return NextResponse.redirect(`${appUrl}/dashboard`);
  } catch (err: unknown) {
    console.error("Google callback handler error:", err);
    const message = err instanceof Error ? err.message : "Authentication with Google failed.";
    return NextResponse.redirect(`${appUrl}/login?error=${encodeURIComponent(message)}`);
  }
}
