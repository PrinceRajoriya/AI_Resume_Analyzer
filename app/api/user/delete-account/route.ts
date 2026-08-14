import { NextRequest, NextResponse } from "next/server";
import { getServerSession, destroySession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logSecurityEvent } from "@/lib/auth/audit";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { confirmation } = await req.json();
    if (confirmation !== "DELETE") {
      return NextResponse.json(
        { success: false, error: "Please type DELETE to confirm permanent account deletion." },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    // Log deletion event before cascade delete
    await logSecurityEvent({
      userId,
      action: "ACCOUNT_DELETED",
      details: { email: session.user.email, phone: session.user.phone },
    });

    // Cascade delete user and all associated data
    await db.user.delete({
      where: { id: userId },
    });

    // Clear session cookies
    await destroySession();

    return NextResponse.json({
      success: true,
      message: "Account and all associated resume data permanently deleted.",
    });
  } catch (error: unknown) {
    console.error("Delete account error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete account." },
      { status: 500 }
    );
  }
}
