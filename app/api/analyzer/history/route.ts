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

    const analyses = await db.resumeAnalysis.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({
      success: true,
      data: analyses.map((a) => ({
        id: a.id,
        resumeTitle: a.resumeTitle,
        fileName: a.fileName,
        targetRole: a.targetRole,
        overallScore: a.overallScore,
        atsScore: a.atsScore,
        skills: JSON.parse(a.skills),
        strengths: JSON.parse(a.strengths),
        improvements: JSON.parse(a.improvements),
        missingKeywords: JSON.parse(a.missingKeywords),
        bulletSuggestions: JSON.parse(a.bulletSuggestions),
        createdAt: a.createdAt,
      })),
    });
  } catch (error: unknown) {
    console.error("Fetch analysis history error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch history." },
      { status: 500 }
    );
  }
}
