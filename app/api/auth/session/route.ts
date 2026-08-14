import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getAuthProvidersStatus } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sessionData = await getServerSession();
    const providersStatus = getAuthProvidersStatus();

    if (!sessionData) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        providers: providersStatus,
      });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: sessionData.user.id,
        name: sessionData.user.name,
        email: sessionData.user.email,
        emailVerified: sessionData.user.emailVerified,
        phone: sessionData.user.phone,
        phoneVerified: sessionData.user.phoneVerified,
        image: sessionData.user.image,
        role: sessionData.user.role,
        accounts: sessionData.user.accounts,
        createdAt: sessionData.user.createdAt,
      },
      session: {
        id: sessionData.session.id,
        deviceInfo: sessionData.session.deviceInfo,
        ipAddress: sessionData.session.ipAddress,
        lastActiveAt: sessionData.session.lastActiveAt,
        expiresAt: sessionData.session.expiresAt,
      },
      providers: providersStatus,
    });
  } catch (error: unknown) {
    console.error("Session retrieval error:", error);
    return NextResponse.json(
      { authenticated: false, user: null, error: "Failed to retrieve session." },
      { status: 500 }
    );
  }
}
