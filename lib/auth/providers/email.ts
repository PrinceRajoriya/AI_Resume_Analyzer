import { Resend } from "resend";
import nodemailer from "nodemailer";

export interface SendEmailOtpOptions {
  to: string;
  code: string;
  expiresInMinutes: number;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider: "resend" | "smtp" | "dev_mode";
}

// In-memory dev cache for inspector banner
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
<body style="margin: 0; padding: 0; background-color: #080c14; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #080c14; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 520px; background-color: #0d1322; border: 1px solid #1e293b; border-radius: 20px; overflow: hidden; padding: 40px 32px; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
          <!-- Logo / Header -->
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; background: linear-gradient(135deg, #6366f1 0%, #38bdf8 100%); border-radius: 16px; margin-bottom: 16px; box-shadow: 0 4px 15px rgba(99,102,241,0.35);">
                <span style="font-size: 28px; line-height: 56px; color: #ffffff;">✨</span>
              </div>
              <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">ResumeAI</h1>
              <p style="margin: 6px 0 0 0; font-size: 14px; color: #94a3b8; font-weight: 500;">Next-Gen Career Intelligence</p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="border-top: 1px solid #1e293b; padding-top: 24px;">
              <h2 style="margin: 0 0 12px 0; font-size: 18px; font-weight: 700; color: #f1f5f9;">Your Verification Code</h2>
              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #94a3b8;">
                Use the 6-digit code below to securely authenticate your session. This single-use code is valid for <strong>${expiresInMinutes} minutes</strong>.
              </p>
            </td>
          </tr>

          <!-- OTP Box -->
          <tr>
            <td align="center" style="padding: 12px 0 24px 0;">
              <div style="background-color: #1e1b4b; border: 1px solid #6366f1; border-radius: 16px; padding: 20px 32px; display: inline-block; letter-spacing: 0.4em; font-size: 38px; font-weight: 900; color: #a5b4fc; font-family: 'Courier New', Courier, monospace; box-shadow: 0 0 20px rgba(99,102,241,0.2);">
                ${code}
              </div>
            </td>
          </tr>

          <!-- Security Note -->
          <tr>
            <td style="background-color: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 16px 20px; margin-top: 12px;">
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #cbd5e1;">
                🔒 <strong>Security Warning:</strong> Never share this verification code with anyone. Our support team will never request your code. If you did not request this email, please ignore it.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top: 32px; border-top: 1px solid #1e293b; margin-top: 24px;">
              <p style="margin: 0; font-size: 12px; color: #64748b;">
                © ${new Date().getFullYear()} ResumeAI Platform. All rights reserved.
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
 * Send real 6-digit OTP code via Resend, SMTP (Gmail), or fallback mode
 */
export async function sendEmailOtp({
  to,
  code,
  expiresInMinutes = 10,
}: SendEmailOtpOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "ResumeAI Auth <onboarding@resend.dev>";

  // 1. Resend API Dispatch
  if (apiKey && apiKey.trim() !== "" && !apiKey.includes("YOUR_")) {
    try {
      const resend = new Resend(apiKey);
      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: [to],
        subject: `${code} is your ResumeAI verification code`,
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

  // 2. Direct Gmail / SMTP Dispatch (using Nodemailer)
  const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"ResumeAI" <${gmailUser}>`,
        to,
        subject: `${code} is your ResumeAI verification code`,
        html: generateEmailHtml(code, expiresInMinutes),
      });

      return {
        success: true,
        messageId: info.messageId,
        provider: "smtp",
      };
    } catch (smtpErr) {
      console.error("SMTP error:", smtpErr);
      return {
        success: false,
        error: smtpErr instanceof Error ? smtpErr.message : "SMTP delivery failed.",
        provider: "smtp",
      };
    }
  }

  // 3. Fallback logger when no email provider keys are configured yet
  console.log("\n========================================================");
  console.log("📨 [AUTHENTICATION OTP DISPATCHED]");
  console.log(`To: ${to}`);
  console.log(`Verification Code: [ ${code} ]`);
  console.log(`Expires in: ${expiresInMinutes} minutes`);
  console.log("Tip: Add RESEND_API_KEY or GMAIL_APP_PASSWORD in Vercel for live inbox delivery.");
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
