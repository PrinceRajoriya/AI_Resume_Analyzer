import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { unlinkIdentity } from "@/lib/auth/account-linker";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { type } = await req.json();
    if (!type || !["google", "email", "phone"].includes(type)) {
      return NextResponse.json(
        { success: false, error: "Invalid identity type to unlink." },
        { status: 400 }
      );
    }

    const result = await unlinkIdentity(session.user.id, type as "google" | "email" | "phone");
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `${type.toUpperCase()} sign-in method unlinked successfully.`,
    });
  } catch (error: unknown) {
    console.error("Unlink identity error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to unlink identity." },
      { status: 500 }
    );
  }
}
