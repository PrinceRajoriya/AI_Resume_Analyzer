import { NextResponse } from "next/server";
import { devLatestOtpCache } from "@/lib/auth/providers/email";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ disabled: true }, { status: 403 });
  }

  return NextResponse.json({
    latestEmail: devLatestOtpCache.email || null,
    latestPhone: devLatestOtpCache.phone || null,
  });
}
