import { NextRequest, NextResponse } from "next/server";
import { createOtpToken, OTP_EXPIRY_MINUTES } from "@/lib/auth/otp";
import { checkRateLimit, getClientIp } from "@/lib/auth/rate-limit";
import { sendEmailOtp } from "@/lib/auth/providers/email";
import { sendSmsOtp, normalizePhoneNumber } from "@/lib/auth/providers/sms";
import { logSecurityEvent } from "@/lib/auth/audit";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, identifier } = body;

    if (!type || !identifier || typeof identifier !== "string") {
      return NextResponse.json(
        { success: false, error: "Identifier and type (EMAIL or PHONE) are required." },
        { status: 400 }
      );
    }

    const ipAddress = getClientIp(req);
    const userAgent = req.headers.get("user-agent");

    // 1. IP-based Rate Limiting (Max 20 OTP dispatches per hour per IP)
    const ipRateLimit = await checkRateLimit(`otp:ip:${ipAddress}`, 20, 3600);
    if (!ipRateLimit.success) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many verification requests. Please try again in ${Math.ceil(
            (ipRateLimit.retryAfterSeconds || 60) / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    let targetIdentifier = identifier.trim().toLowerCase();

    if (type === "EMAIL") {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(targetIdentifier)) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid email address." },
          { status: 400 }
        );
      }

      // Email-specific Rate Limiting (Max 5 OTP requests per 15 mins)
      const emailRateLimit = await checkRateLimit(`otp:email:${targetIdentifier}`, 5, 900);
      if (!emailRateLimit.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Too many verification attempts for this email. Please wait a few minutes before trying again.",
          },
          { status: 429 }
        );
      }

      // Create OTP record in database with cooldown enforcement
      const otpResult = await createOtpToken(targetIdentifier, "EMAIL", ipAddress);
      if (!otpResult.success || !otpResult.data) {
        return NextResponse.json(
          { success: false, error: otpResult.error || "Failed to create verification code." },
          { status: 429 }
        );
      }

      // Send real email via Resend or Gmail SMTP
      const emailDelivery = await sendEmailOtp({
        to: targetIdentifier,
        code: otpResult.data.code,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
      });

      if (!emailDelivery.success) {
        return NextResponse.json(
          { success: false, error: emailDelivery.error || "Failed to deliver verification email." },
          { status: 500 }
        );
      }

      await logSecurityEvent({
        action: "OTP_SENT_EMAIL",
        ipAddress,
        userAgent,
        details: { email: targetIdentifier, provider: emailDelivery.provider },
      });

      return NextResponse.json({
        success: true,
        message: `Verification code sent to ${targetIdentifier}.`,
        cooldownSeconds: otpResult.data.cooldownSecondsRemaining,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
        provider: emailDelivery.provider,
        // If no external mailer is configured, provide demo code hint for instant testing
        codeHint: emailDelivery.provider === "dev_mode" ? otpResult.data.code : undefined,
      });
    } else if (type === "PHONE") {
      // Validate & normalize phone
      const phoneCheck = normalizePhoneNumber(identifier);
      if (!phoneCheck.isValid) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid international mobile phone number." },
          { status: 400 }
        );
      }

      targetIdentifier = phoneCheck.e164;

      // Phone-specific Rate Limiting (Max 5 SMS requests per hour)
      const phoneRateLimit = await checkRateLimit(`otp:phone:${targetIdentifier}`, 5, 3600);
      if (!phoneRateLimit.success) {
        return NextResponse.json(
          {
            success: false,
            error: "Too many SMS requests for this phone number. Please wait before requesting another code.",
          },
          { status: 429 }
        );
      }

      // Create OTP record with cooldown
      const otpResult = await createOtpToken(targetIdentifier, "PHONE", ipAddress);
      if (!otpResult.success || !otpResult.data) {
        return NextResponse.json(
          { success: false, error: otpResult.error || "Failed to create verification code." },
          { status: 429 }
        );
      }

      // Send real SMS via Twilio
      const smsDelivery = await sendSmsOtp({
        to: targetIdentifier,
        code: otpResult.data.code,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
      });

      if (!smsDelivery.success) {
        return NextResponse.json(
          { success: false, error: smsDelivery.error || "Failed to deliver SMS verification." },
          { status: 500 }
        );
      }

      await logSecurityEvent({
        action: "OTP_SENT_PHONE",
        ipAddress,
        userAgent,
        details: { phone: targetIdentifier, provider: smsDelivery.provider },
      });

      return NextResponse.json({
        success: true,
        message: `Verification code sent via SMS to ${phoneCheck.formattedInternational}.`,
        normalizedPhone: phoneCheck.formattedInternational,
        cooldownSeconds: otpResult.data.cooldownSecondsRemaining,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
        provider: smsDelivery.provider,
        codeHint: smsDelivery.provider === "dev_mode" ? otpResult.data.code : undefined,
      });
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid type. Must be EMAIL or PHONE." },
        { status: 400 }
      );
    }
  } catch (error: unknown) {
    console.error("OTP send handler exception:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while sending verification code." },
      { status: 500 }
    );
  }
}
