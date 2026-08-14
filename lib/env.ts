export interface AuthProvidersStatus {
  google: {
    configured: boolean;
    clientId: string | null;
  };
  email: {
    configured: boolean;
    provider: "resend" | "dev_mode";
    from: string;
  };
  sms: {
    configured: boolean;
    provider: "twilio" | "dev_mode";
    fromNumber: string | null;
  };
  environment: "development" | "production";
}

export function getAuthProvidersStatus(): AuthProvidersStatus {
  const isProd = process.env.NODE_ENV === "production";

  const googleClientId = process.env.GOOGLE_CLIENT_ID || null;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || null;
  const googleConfigured = Boolean(googleClientId && googleClientSecret && googleClientId.trim() !== "");

  const resendApiKey = process.env.RESEND_API_KEY || null;
  const emailConfigured = Boolean(resendApiKey && resendApiKey.trim() !== "" && !resendApiKey.includes("YOUR_"));

  const twilioSid = process.env.TWILIO_ACCOUNT_SID || null;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN || null;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER || null;
  const smsConfigured = Boolean(
    twilioSid &&
    twilioToken &&
    twilioFrom &&
    twilioSid.trim() !== "" &&
    !twilioSid.includes("YOUR_")
  );

  return {
    google: {
      configured: googleConfigured,
      clientId: googleConfigured ? googleClientId : null,
    },
    email: {
      configured: emailConfigured,
      provider: emailConfigured ? "resend" : "dev_mode",
      from: process.env.EMAIL_FROM || "AI Resume Analyzer <onboarding@resend.dev>",
    },
    sms: {
      configured: smsConfigured,
      provider: smsConfigured ? "twilio" : "dev_mode",
      fromNumber: twilioFrom,
    },
    environment: isProd ? "production" : "development",
  };
}

export function getAppUrl(): string {
  if (process.env.APP_URL && process.env.APP_URL.trim() !== "") {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  if (process.env.NEXT_PUBLIC_APP_URL && process.env.NEXT_PUBLIC_APP_URL.trim() !== "") {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function getAuthSecret(): string {
  const secret = process.env.SESSION_SECRET || process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      // Return deterministic fallback if not set to prevent unhandled crash, but log error
      console.warn("WARNING: SESSION_SECRET is not configured in production environment.");
      return "ai_resume_analyzer_prod_fallback_secret_key_32_bytes_long";
    }
    return "ai_resume_analyzer_fallback_dev_secret_key_32_chars_long";
  }
  return secret;
}
