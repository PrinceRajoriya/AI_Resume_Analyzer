import { Resend } from "resend";

export interface SendEmailOtpOptions {
  to: string;
  code: string;
  expiresInMinutes: number;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider: "resend" | "dev_mode";
}

// In-memory dev cache for inspector banner in development mode
export const devLatestOtpCache: { email?: { to: string; code: string; timestamp: Date }; phone?: { to: string; code: string; timestamp: Date } } = {};

/**
 * Generate responsive HTML email template for AI Resume Analyzer OTP
 */
function generateEmailHtml(code: string, expiresInMinutes: number): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your AI Resume Analyzer Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #0b0f19; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #111827; border: 1px solid #1f2937; border-radius: 16px; overflow: hidden; padding: 36px 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <!-- Logo / Header -->
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <div style="display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; background: linear-gradient(135deg, #6366f1 0%, #4338ca 100%); border-radius: 12px; margin-bottom: 12px;">
                <span style="font-size: 26px; font-weight: bold; color: #ffffff;">⚡</span>
              </div>
              <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">AI Resume Analyzer</h1>
              <p style="margin: 6px 0 0 0; font-size: 14px; color: #9ca3af;">AI-Powered Career Intelligence</p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="border-top: 1px solid #1f2937; padding-top: 24px;">
              <h2 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 600; color: #e5e7eb;">Verification Code</h2>
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.5; color: #9ca3af;">
                Use the 6-digit code below to securely sign in to your AI Career Workspace. This code is valid for <strong>${expiresInMinutes} minutes</strong>.
              </p>
            </td>
          </tr>

          <!-- OTP Box -->
          <tr>
            <td align="center" style="padding: 12px 0 24px 0;">
              <div style="background-color: #1e1b4b; border: 1px solid #4338ca; border-radius: 12px; padding: 18px 24px; display: inline-block; letter-spacing: 0.35em; font-size: 36px; font-weight: 800; color: #818cf8; font-family: monospace;">
                ${code}
              </div>
            </td>
          </tr>

          <!-- Security Note -->
          <tr>
            <td style="background-color: #1f2937; border-radius: 8px; padding: 14px 18px; margin-top: 12px;">
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #d1d5db;">
                🔒 <strong>Security Tip:</strong> Never share this code with anyone. Our team will never ask for your verification code. If you did not request this, you can safely ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top: 32px; border-top: 1px solid #1f2937; margin-top: 24px;">
              <p style="margin: 0; font-size: 12px; color: #6b7280;">
                © ${new Date().getFullYear()} AI Resume Analyzer Inc. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Send real 6-digit OTP code via Resend or log in development mode
 */
export async function sendEmailOtp({
  to,
  code,
  expiresInMinutes = 10,
}: SendEmailOtpOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "AI Resume Analyzer <onboarding@resend.dev>";

  // Check if Resend is configured
  if (apiKey && apiKey.trim() !== "" && !apiKey.includes("YOUR_")) {
    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [to],
        subject: `${code} is your AI Resume Analyzer verification code`,
        html: generateEmailHtml(code, expiresInMinutes),
      });

      if (error) {
        console.error("Resend API error:", error);
        return {
          success: false,
          error: error.message || "Failed to deliver email through Resend.",
          provider: "resend",
        };
      }

      return {
        success: true,
        messageId: data?.id,
        provider: "resend",
      };
    } catch (err: unknown) {
      console.error("Resend delivery exception:", err);
      return {
        success: false,
        error: err instanceof Error ? err.message : "Email delivery failed.",
        provider: "resend",
      };
    }
  }

  // Fallback logger when RESEND_API_KEY is not yet added in environment
  console.log("\n========================================================");
  console.log("📨 [AUTHENTICATION OTP DISPATCHED]");
  console.log(`To: ${to}`);
  console.log(`Verification Code: [ ${code} ]`);
  console.log(`Expires in: ${expiresInMinutes} minutes`);
  console.log("Tip: Add RESEND_API_KEY in environment variables for live inbox delivery.");
  console.log("========================================================\n");

  devLatestOtpCache.email = {
    to,
    code,
    timestamp: new Date(),
  };

  return {
    success: true,
    messageId: `log_${Date.now()}`,
    provider: "dev_mode",
  };
}
