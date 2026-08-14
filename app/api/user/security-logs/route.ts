import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const logs = await db.auditLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      logs: logs.map((log) => ({
        id: log.id,
        action: log.action,
        ipAddress: log.ipAddress || "Unknown IP",
        userAgent: log.userAgent || "Unknown Browser",
        details: log.details ? JSON.parse(log.details) : null,
        createdAt: log.createdAt,
      })),
    });
  } catch (error: unknown) {
    console.error("Security logs retrieval error:", error);
    return NextResponse.json({ success: false, error: "Failed to load audit logs." }, { status: 500 });
  }
}
