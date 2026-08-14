import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { generateTotpSetup, verifyTotpCode } from "@/lib/auth/totp";
import { logSecurityEvent } from "@/lib/auth/audit";

export const dynamic = "force-dynamic";

// Temporary in-memory pending secret cache for 2FA enrollment verification
const pendingTotpSecrets = new Map<string, string>();

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const identifier = session.user.email || session.user.phone || session.user.id;
    const setup = await generateTotpSetup(identifier);

    // Save pending secret until verified
    pendingTotpSecrets.set(session.user.id, setup.secret);

    return NextResponse.json({
      success: true,
      data: {
        secret: setup.secret,
        qrCodeDataUrl: setup.qrCodeDataUrl,
      },
    });
  } catch (error: unknown) {
    console.error("TOTP setup error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to initialize 2FA." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code || code.length !== 6) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid 6-digit code." },
        { status: 400 }
      );
    }

    const pendingSecret = pendingTotpSecrets.get(session.user.id);
    if (!pendingSecret) {
      return NextResponse.json(
        { success: false, error: "No pending 2FA setup found. Please scan the QR code again." },
        { status: 400 }
      );
    }

    const isValid = verifyTotpCode(code, pendingSecret);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Incorrect 6-digit code. Please check your authenticator app." },
        { status: 400 }
      );
    }

    pendingTotpSecrets.delete(session.user.id);

    await logSecurityEvent({
      userId: session.user.id,
      action: "ACCOUNT_LINKED",
      details: { method: "TOTP_AUTHENTICATOR_APP" },
    });

    return NextResponse.json({
      success: true,
      message: "Authenticator App (2FA) successfully linked to your account!",
    });
  } catch (error: unknown) {
    console.error("TOTP verification error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to verify 2FA code." },
      { status: 500 }
    );
  }
}
