import { db } from "@/lib/db";

export type AuditAction =
  | "LOGIN_GOOGLE"
  | "LOGIN_EMAIL_OTP"
  | "LOGIN_PHONE_OTP"
  | "OTP_SENT_EMAIL"
  | "OTP_SENT_PHONE"
  | "OTP_FAILED_ATTEMPT"
  | "ACCOUNT_LINKED"
  | "ACCOUNT_UNLINKED"
  | "SESSION_CREATED"
  | "SESSION_REVOKED"
  | "ALL_SESSIONS_REVOKED"
  | "ACCOUNT_DELETED"
  | "RESUME_ANALYZED";

export async function logSecurityEvent(params: {
  userId?: string | null;
  action: AuditAction;
  ipAddress?: string | null;
  userAgent?: string | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
        details: params.details ? JSON.stringify(params.details) : null,
      },
    });
  } catch (error) {
    console.error("Failed to write security audit log:", error);
  }
}
