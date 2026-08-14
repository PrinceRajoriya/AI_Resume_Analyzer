import crypto from "crypto";
import { db } from "@/lib/db";
import { getAuthSecret } from "@/lib/env";

export const OTP_EXPIRY_MINUTES = 10;
export const OTP_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 3;

/**
 * Generate a cryptographically secure 6-digit numeric OTP code
 */
export function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Hash the OTP code with SHA-256 and HMAC salt using AUTH_SECRET
 */
export function hashOtp(code: string, identifier: string): string {
  const secret = getAuthSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`${identifier.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export interface CreateOtpResult {
  code: string;
  expiresAt: Date;
  resendAvailableAt: Date;
  cooldownSecondsRemaining: number;
}

/**
 * Create a new OTP token in the database after checking cooldown
 */
export async function createOtpToken(
  identifier: string,
  type: "EMAIL" | "PHONE",
  ipAddress?: string | null
): Promise<{ success: boolean; data?: CreateOtpResult; error?: string; retryAfter?: number }> {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const now = new Date();

  // 1. Check if an active OTP exists with a cooldown restriction
  const existingOtp = await db.otpToken.findFirst({
    where: {
      identifier: normalizedIdentifier,
      type,
      consumedAt: null,
      expiresAt: { gt: now },
    },
    orderBy: { createdAt: "desc" },
  });

  if (existingOtp && existingOtp.resendAvailableAt > now) {
    const secondsLeft = Math.ceil((existingOtp.resendAvailableAt.getTime() - now.getTime()) / 1000);
    return {
      success: false,
      error: `Please wait ${secondsLeft} seconds before requesting a new verification code.`,
      retryAfter: secondsLeft,
    };
  }

  // Invalidate previous unconsumed OTPs for this identifier to prevent replay
  await db.otpToken.updateMany({
    where: {
      identifier: normalizedIdentifier,
      type,
      consumedAt: null,
    },
    data: {
      consumedAt: now,
    },
  });

  // Generate new OTP
  const rawCode = generateNumericOtp();
  const hashedCode = hashOtp(rawCode, normalizedIdentifier);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);
  const resendAvailableAt = new Date(now.getTime() + OTP_COOLDOWN_SECONDS * 1000);

  await db.otpToken.create({
    data: {
      identifier: normalizedIdentifier,
      hashedCode,
      type,
      expiresAt,
      resendAvailableAt,
      attempts: 0,
      maxAttempts: OTP_MAX_ATTEMPTS,
      ipAddress: ipAddress || null,
    },
  });

  return {
    success: true,
    data: {
      code: rawCode,
      expiresAt,
      resendAvailableAt,
      cooldownSecondsRemaining: OTP_COOLDOWN_SECONDS,
    },
  };
}

export interface VerifyOtpResult {
  success: boolean;
  error?: string;
  attemptsRemaining?: number;
  expired?: boolean;
}

/**
 * Verify an entered 6-digit OTP code against the database
 */
export async function verifyOtpToken(
  identifier: string,
  code: string,
  type: "EMAIL" | "PHONE"
): Promise<VerifyOtpResult> {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const trimmedCode = code.trim();
  const now = new Date();

  // Find latest active OTP
  const otpRecord = await db.otpToken.findFirst({
    where: {
      identifier: normalizedIdentifier,
      type,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otpRecord) {
    return {
      success: false,
      error: "No active verification code found. Please request a new code.",
    };
  }

  // Check if expired
  if (otpRecord.expiresAt < now) {
    await db.otpToken.update({
      where: { id: otpRecord.id },
      data: { consumedAt: now },
    });
    return {
      success: false,
      error: "Verification code has expired. Please request a new one.",
      expired: true,
    };
  }

  // Check if max attempts reached
  if (otpRecord.attempts >= otpRecord.maxAttempts) {
    await db.otpToken.update({
      where: { id: otpRecord.id },
      data: { consumedAt: now },
    });
    return {
      success: false,
      error: "Too many incorrect attempts. This code has been invalidated for security. Please request a new code.",
    };
  }

  // Verify hash using constant-time comparison
  const expectedHash = hashOtp(trimmedCode, normalizedIdentifier);
  const recordBuffer = Buffer.from(otpRecord.hashedCode, "hex");
  const inputBuffer = Buffer.from(expectedHash, "hex");

  const isMatch =
    recordBuffer.length === inputBuffer.length &&
    crypto.timingSafeEqual(recordBuffer, inputBuffer);

  if (!isMatch) {
    const updatedAttempts = otpRecord.attempts + 1;
    const remaining = otpRecord.maxAttempts - updatedAttempts;

    if (remaining <= 0) {
      await db.otpToken.update({
        where: { id: otpRecord.id },
        data: {
          attempts: updatedAttempts,
          consumedAt: now, // Invalidate code
        },
      });
      return {
        success: false,
        error: "Incorrect code. Maximum attempts exceeded. Code has been invalidated.",
        attemptsRemaining: 0,
      };
    } else {
      await db.otpToken.update({
        where: { id: otpRecord.id },
        data: { attempts: updatedAttempts },
      });
      return {
        success: false,
        error: `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        attemptsRemaining: remaining,
      };
    }
  }

  // Code is valid! Consume immediately
  await db.otpToken.update({
    where: { id: otpRecord.id },
    data: { consumedAt: now },
  });

  return { success: true };
}
