import { NextRequest, NextResponse } from "next/server";
import { verifyOtpToken } from "@/lib/auth/otp";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import {
  resolveEmailOtpUser,
  resolvePhoneOtpUser,
  linkEmailToUser,
  linkPhoneToUser,
} from "@/lib/auth/account-linker";
import { createSession, getServerSession } from "@/lib/auth/session";
import { logSecurityEvent } from "@/lib/auth/audit";
import { normalizePhoneNumber } from "@/lib/auth/providers/sms";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, identifier, code, linkMode } = body;

    if (!type || !identifier || !code || typeof code !== "string") {
      return NextResponse.json(
        { success: false, error: "Identifier, code, and type are required." },
        { status: 400 }
      );
    }

    const ipAddress = getClientIp(req);
    const userAgent = req.headers.get("user-agent");

    // 1. Rate limiting on OTP verification attempts (Max 15 verification attempts per 15 mins per IP to stop brute force)
    const bruteForceLimit = await checkRateLimit(`otp:verify:ip:${ipAddress}`, 15, 900);
    if (!bruteForceLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many failed verification attempts. Please wait 15 minutes before trying again.",
        },
        { status: 429 }
      );
    }

    let targetIdentifier = identifier.trim();
    if (type === "PHONE") {
      const phoneNorm = normalizePhoneNumber(identifier);
      if (phoneNorm.isValid) {
        targetIdentifier = phoneNorm.e164;
      }
    } else {
      targetIdentifier = targetIdentifier.toLowerCase();
    }

    // 2. Cryptographic OTP Verification
    const verification = await verifyOtpToken(targetIdentifier, code, type);
    if (!verification.success) {
      await logSecurityEvent({
        action: "OTP_FAILED_ATTEMPT",
        ipAddress,
        userAgent,
        details: { identifier: targetIdentifier, type, error: verification.error },
      });

      return NextResponse.json(
        {
          success: false,
          error: verification.error,
          attemptsRemaining: verification.attemptsRemaining,
          expired: verification.expired,
        },
        { status: 400 }
      );
    }

    // 3. Handle Link Mode vs Login Mode
    if (linkMode) {
      const currentSession = await getServerSession();
      if (!currentSession) {
        return NextResponse.json(
          { success: false, error: "You must be signed in to link a new identity." },
          { status: 401 }
        );
      }

      if (type === "EMAIL") {
        const linkResult = await linkEmailToUser(
          currentSession.user.id,
          targetIdentifier,
          ipAddress,
          userAgent
        );
        if (!linkResult.success) {
          return NextResponse.json(
            { success: false, error: linkResult.error },
            { status: 400 }
          );
        }
      } else if (type === "PHONE") {
        const linkResult = await linkPhoneToUser(
          currentSession.user.id,
          targetIdentifier,
          ipAddress,
          userAgent
        );
        if (!linkResult.success) {
          return NextResponse.json(
            { success: false, error: linkResult.error },
            { status: 400 }
          );
        }
      }

      return NextResponse.json({
        success: true,
        message: `${type === "EMAIL" ? "Email" : "Phone number"} successfully linked to your account!`,
      });
    }

    // Regular Sign-In Mode: Resolve user & establish session
    let user;
    if (type === "EMAIL") {
      user = await resolveEmailOtpUser(targetIdentifier, ipAddress, userAgent);
    } else {
      user = await resolvePhoneOtpUser(targetIdentifier, ipAddress, userAgent);
    }

    // Create session & write HTTP-only secure cookie
    await createSession(user.id, { ipAddress, userAgent });

    return NextResponse.json({
      success: true,
      message: "Successfully authenticated.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
      redirectUrl: "/dashboard",
    });
  } catch (error: unknown) {
    console.error("OTP verification exception:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during verification." },
      { status: 500 }
    );
  }
}
