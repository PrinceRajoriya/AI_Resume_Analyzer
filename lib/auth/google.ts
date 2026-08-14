import crypto from "crypto";
import { cookies } from "next/headers";
import { getAppUrl } from "@/lib/env";

export const GOOGLE_OAUTH_STATE_COOKIE = "google_oauth_state";

export interface GoogleProfile {
  sub: string;
  name: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email: string;
  email_verified: boolean;
}

export interface GoogleTokens {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
  token_type: string;
  id_token: string;
}

/**
 * Generate Google OAuth 2.0 Authorization URL with CSRF state protection
 */
export function getGoogleAuthUrl(): { url: string; state: string } {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured in environment variables.");
  }

  const redirectUri = `${getAppUrl()}/api/auth/callback/google`;
  const state = crypto.randomBytes(24).toString("hex");

  // Store state in an HTTP-only temporary cookie for CSRF defense
  const cookieStore = cookies();
  cookieStore.set(GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60, // 10 minutes
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid profile email",
    state,
    access_type: "offline",
    prompt: "consent",
  });

  return {
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    state,
  };
}

/**
 * Exchange Google authorization code for tokens and fetch user profile
 */
export async function handleGoogleCallback(code: string, state: string): Promise<{
  profile: GoogleProfile;
  tokens: GoogleTokens;
}> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials are missing.");
  }

  // 1. Verify CSRF State
  const cookieStore = cookies();
  const savedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(GOOGLE_OAUTH_STATE_COOKIE);

  if (!savedState || savedState !== state) {
    throw new Error("Invalid OAuth state parameter. Possible CSRF attack detected.");
  }

  // 2. Exchange authorization code for tokens
  const redirectUri = `${getAppUrl()}/api/auth/callback/google`;
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenResponse.ok) {
    const errText = await tokenResponse.text();
    console.error("Google token exchange error:", errText);
    throw new Error("Failed to exchange authorization code with Google.");
  }

  const tokens: GoogleTokens = await tokenResponse.json();

  // 3. Fetch Google User Profile
  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!profileResponse.ok) {
    throw new Error("Failed to retrieve user profile from Google.");
  }

  const profile: GoogleProfile = await profileResponse.json();
  return { profile, tokens };
}
