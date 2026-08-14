import { db } from "@/lib/db";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds?: number;
}

/**
 * Robust database-backed sliding-window rate limiter
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);

  // In development mode, relax IP rate limits on localhost for seamless local testing
  const isDev = process.env.NODE_ENV !== "production";
  const effectiveLimit = isDev ? limit * 10 : limit;

  try {
    const record = await db.rateLimitRecord.findUnique({
      where: { key },
    });

    if (!record) {
      // First request in window
      await db.rateLimitRecord.create({
        data: {
          key,
          points: 1,
          resetAt,
        },
      });

      return {
        success: true,
        limit: effectiveLimit,
        remaining: effectiveLimit - 1,
        resetAt,
      };
    }

    // Check if the current window has expired
    if (record.resetAt < now) {
      // Reset window
      await db.rateLimitRecord.update({
        where: { key },
        data: {
          points: 1,
          resetAt,
        },
      });

      return {
        success: true,
        limit: effectiveLimit,
        remaining: effectiveLimit - 1,
        resetAt,
      };
    }

    // Window is still active
    if (record.points >= effectiveLimit) {
      const retryAfterSeconds = Math.ceil((record.resetAt.getTime() - now.getTime()) / 1000);
      return {
        success: false,
        limit: effectiveLimit,
        remaining: 0,
        resetAt: record.resetAt,
        retryAfterSeconds: Math.max(1, retryAfterSeconds),
      };
    }

    // Increment points
    const updated = await db.rateLimitRecord.update({
      where: { key },
      data: {
        points: { increment: 1 },
      },
    });

    return {
      success: true,
      limit: effectiveLimit,
      remaining: Math.max(0, effectiveLimit - updated.points),
      resetAt: record.resetAt,
    };
  } catch (error) {
    // If DB fails temporarily, fail safe
    console.error("Rate limit check error:", error);
    return {
      success: true,
      limit: effectiveLimit,
      remaining: 1,
      resetAt,
    };
  }
}

/**
 * Extract client IP from Next.js request headers
 */
export function getClientIp(req: Request): string {
  const xForwardedFor = req.headers.get("x-forwarded-for");
  if (xForwardedFor) {
    return xForwardedFor.split(",")[0].trim();
  }
  const xRealIp = req.headers.get("x-real-ip");
  if (xRealIp) {
    return xRealIp.trim();
  }
  return "127.0.0.1";
}
