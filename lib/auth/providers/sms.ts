import twilio from "twilio";
import { parsePhoneNumber, isValidPhoneNumber } from "libphonenumber-js";
import { devLatestOtpCache } from "./email";

export interface SendSmsOtpOptions {
  to: string; // E.164 format or standard international phone
  code: string;
  expiresInMinutes?: number;
}

export interface SendSmsResult {
  success: boolean;
  messageSid?: string;
  error?: string;
  provider: "twilio" | "dev_mode";
  normalizedPhone?: string;
}

/**
 * Validate and format phone number to E.164 standard (+14155552671)
 */
export function normalizePhoneNumber(rawPhone: string, defaultCountry = "US"): {
  isValid: boolean;
  e164: string;
  formattedInternational: string;
  country?: string;
} {
  try {
    const cleaned = rawPhone.trim();
    if (!isValidPhoneNumber(cleaned, defaultCountry as any)) {
      return {
        isValid: false,
        e164: "",
        formattedInternational: "",
      };
    }

    const parsed = parsePhoneNumber(cleaned, defaultCountry as any);
    return {
      isValid: true,
      e164: parsed.number, // E.164 e.g. +14155552671
      formattedInternational: parsed.formatInternational(),
      country: parsed.country,
    };
  } catch {
    return {
      isValid: false,
      e164: "",
      formattedInternational: "",
    };
  }
}

/**
 * Send real 6-digit SMS OTP via Twilio or log in development mode
 */
export async function sendSmsOtp({
  to,
  code,
  expiresInMinutes = 10,
}: SendSmsOtpOptions): Promise<SendSmsResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  // Normalize phone number
  const { isValid, e164, formattedInternational } = normalizePhoneNumber(to);
  if (!isValid) {
    return {
      success: false,
      error: "Please enter a valid international mobile phone number.",
      provider: "twilio",
    };
  }

  const messageBody = `Your AI Resume Analyzer verification code is: ${code}. Valid for ${expiresInMinutes} minutes. Do not share this code.`;

  // Check if Twilio credentials are configured
  if (
    accountSid &&
    authToken &&
    fromNumber &&
    accountSid.trim() !== "" &&
    !accountSid.includes("YOUR_")
  ) {
    try {
      const client = twilio(accountSid, authToken);
      const message = await client.messages.create({
        body: messageBody,
        from: fromNumber,
        to: e164,
      });

      return {
        success: true,
        messageSid: message.sid,
        provider: "twilio",
        normalizedPhone: e164,
      };
    } catch (err: unknown) {
      console.error("Twilio SMS delivery exception:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "SMS delivery failed via Twilio.",
        provider: "twilio",
        normalizedPhone: e164,
      };
    }
  }

  // Fallback logger when Twilio credentials are not yet added in environment
  console.log("\n========================================================");
  console.log("📱 [AUTHENTICATION SMS DISPATCHED]");
  console.log(`To: ${e164} (${formattedInternational})`);
  console.log(`Verification Code: [ ${code} ]`);
  console.log(`Message: "${messageBody}"`);
  console.log("Tip: Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER for live carrier SMS.");
  console.log("========================================================\n");

  devLatestOtpCache.phone = {
    to: e164,
    code,
    timestamp: new Date(),
  };

  return {
    success: true,
    messageSid: `sms_${Date.now()}`,
    provider: "dev_mode",
    normalizedPhone: e164,
  };
}
