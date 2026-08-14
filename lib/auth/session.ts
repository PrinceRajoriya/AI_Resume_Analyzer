import crypto from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import type { User, Session } from "@prisma/client";

export const SESSION_COOKIE_NAME = "ai_resume_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export interface AuthenticatedUser extends User {
  accounts: {
    provider: string;
    providerAccountId: string;
    createdAt: Date;
  }[];
}

export interface SessionWithUser {
  session: Session;
  user: AuthenticatedUser;
}

/**
 * Generate a cryptographically secure 256-bit session token
 */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Parse a simplified device info string from User-Agent
 */
export function parseDeviceInfo(userAgent: string | null): string {
  if (!userAgent) return "Unknown Device";
  let browser = "Browser";
  if (userAgent.includes("Chrome") && !userAgent.includes("Edg")) browser = "Chrome";
  else if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) browser = "Safari";
  else if (userAgent.includes("Firefox")) browser = "Firefox";
  else if (userAgent.includes("Edg")) browser = "Edge";

  let os = "Desktop";
  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Macintosh") || userAgent.includes("Mac OS")) os = "macOS";
  else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) os = "iOS";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("Linux")) os = "Linux";

  return `${browser} on ${os}`;
}

/**
 * Create a new database session and set HTTP-only cookie
 */
export async function createSession(
  userId: string,
  options?: {
    ipAddress?: string | null;
    userAgent?: string | null;
  }
): Promise<{ token: string; session: Session }> {
  const sessionToken = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const deviceInfo = parseDeviceInfo(options?.userAgent ?? null);

  const session = await db.session.create({
    data: {
      sessionToken,
      userId,
      expiresAt,
      ipAddress: options?.ipAddress || null,
      userAgent: options?.userAgent || null,
      deviceInfo,
      lastActiveAt: new Date(),
    },
  });

  // Set HTTP-Only Cookie (graceful try-catch for script contexts)
  try {
    const cookieStore = cookies();
    const isProduction = process.env.NODE_ENV === "production";

    cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
      expires: expiresAt,
    });
  } catch {
    // Called outside Next.js request context (e.g. test scripts)
  }

  return { token: sessionToken, session };
}

/**
 * Retrieve current user session from HTTP-only cookie
 */
export async function getServerSession(): Promise<SessionWithUser | null> {
  let sessionToken: string | undefined;

  try {
    const cookieStore = cookies();
    sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  } catch {
    return null;
  }

  if (!sessionToken) {
    return null;
  }

  const session = await db.session.findUnique({
    where: { sessionToken },
    include: {
      user: {
        include: {
          accounts: {
            select: {
              provider: true,
              providerAccountId: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  // Check if session has expired
  if (session.expiresAt < new Date()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  // Throttled update of lastActiveAt (once every 15 minutes)
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  if (session.lastActiveAt < fifteenMinutesAgo) {
    await db.session
      .update({
        where: { id: session.id },
        data: { lastActiveAt: new Date() },
      })
      .catch(() => {});
  }

  return {
    session,
    user: session.user,
  };
}

/**
 * Destroy current session and delete cookie
 */
export async function destroySession(): Promise<void> {
  try {
    const cookieStore = cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (sessionToken) {
      await db.session.delete({ where: { sessionToken } }).catch(() => {});
    }

    cookieStore.delete(SESSION_COOKIE_NAME);
  } catch {
    // Outside request context
  }
}

/**
 * Revoke specific session by ID
 */
export async function revokeSessionById(sessionId: string, userId: string): Promise<boolean> {
  const deleted = await db.session.deleteMany({
    where: {
      id: sessionId,
      userId,
    },
  });
  return deleted.count > 0;
}

/**
 * Revoke all other active sessions for a user
 */
export async function revokeOtherSessions(userId: string, currentSessionToken: string): Promise<number> {
  const result = await db.session.deleteMany({
    where: {
      userId,
      sessionToken: {
        not: currentSessionToken,
      },
    },
  });
  return result.count;
}
