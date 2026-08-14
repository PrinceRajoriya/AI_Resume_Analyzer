import { NextRequest, NextResponse } from "next/server";
import { getServerSession, revokeSessionById, revokeOtherSessions } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logSecurityEvent } from "@/lib/auth/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sessionData = await getServerSession();
    if (!sessionData) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const sessions = await db.session.findMany({
      where: { userId: sessionData.user.id },
      orderBy: { lastActiveAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      currentSessionId: sessionData.session.id,
      sessions: sessions.map((s) => ({
        id: s.id,
        isCurrent: s.id === sessionData.session.id,
        deviceInfo: s.deviceInfo || "Unknown Device",
        ipAddress: s.ipAddress || "Unknown IP",
        lastActiveAt: s.lastActiveAt,
        createdAt: s.createdAt,
        expiresAt: s.expiresAt,
      })),
    });
  } catch (error: unknown) {
    console.error("Fetch sessions error:", error);
    return NextResponse.json({ success: false, error: "Failed to load sessions." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionData = await getServerSession();
    if (!sessionData) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { sessionId, revokeAllOthers } = await req.json();

    if (revokeAllOthers) {
      const count = await revokeOtherSessions(sessionData.user.id, sessionData.session.sessionToken);
      await logSecurityEvent({
        userId: sessionData.user.id,
        action: "ALL_SESSIONS_REVOKED",
        details: { count },
      });
      return NextResponse.json({
        success: true,
        message: `Revoked ${count} other active session(s).`,
      });
    }

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "Session ID is required." }, { status: 400 });
    }

    if (sessionId === sessionData.session.id) {
      return NextResponse.json(
        { success: false, error: "Cannot revoke current session. Use logout instead." },
        { status: 400 }
      );
    }

    const revoked = await revokeSessionById(sessionId, sessionData.user.id);
    if (!revoked) {
      return NextResponse.json({ success: false, error: "Session not found." }, { status: 404 });
    }

    await logSecurityEvent({
      userId: sessionData.user.id,
      action: "SESSION_REVOKED",
      details: { revokedSessionId: sessionId },
    });

    return NextResponse.json({ success: true, message: "Session revoked successfully." });
  } catch (error: unknown) {
    console.error("Revoke session error:", error);
    return NextResponse.json({ success: false, error: "Failed to revoke session." }, { status: 500 });
  }
}
