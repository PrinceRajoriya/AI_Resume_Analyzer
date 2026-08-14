import { NextResponse } from "next/server";
import { destroySession, getServerSession } from "@/lib/auth/session";
import { logSecurityEvent } from "@/lib/auth/audit";

export async function POST() {
  try {
    const session = await getServerSession();
    if (session) {
      await logSecurityEvent({
        userId: session.user.id,
        action: "SESSION_REVOKED",
        details: { reason: "User logged out" },
      });
    }

    await destroySession();
    return NextResponse.json({ success: true, message: "Logged out successfully." });
  } catch (error: unknown) {
    console.error("Logout error:", error);
    return NextResponse.json({ success: false, error: "Failed to log out." }, { status: 500 });
  }
}
