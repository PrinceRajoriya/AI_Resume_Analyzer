import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { logSecurityEvent } from "@/lib/auth/audit";
import { analyzeResumeContent } from "@/lib/analyzer";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const { resumeTitle, fileName, rawText, targetJobDescription } = await req.json();

    if (!rawText || rawText.trim().length < 20) {
      return NextResponse.json(
        { success: false, error: "Please provide resume content with at least 20 characters." },
        { status: 400 }
      );
    }

    const analysis = analyzeResumeContent(rawText, targetJobDescription);

    const record = await db.resumeAnalysis.create({
      data: {
        userId: session.user.id,
        resumeTitle: resumeTitle || fileName || "Uploaded Resume",
        fileName: fileName || null,
        targetRole: targetJobDescription ? "Targeted Job Match" : "General Role",
        rawText,
        overallScore: analysis.overallScore,
        atsScore: analysis.atsScore,
        skills: JSON.stringify(analysis.skills),
        strengths: JSON.stringify(analysis.strengths),
        improvements: JSON.stringify(analysis.improvements),
        missingKeywords: JSON.stringify(analysis.missingKeywords),
        bulletSuggestions: JSON.stringify(analysis.bulletSuggestions),
      },
    });

    await logSecurityEvent({
      userId: session.user.id,
      action: "RESUME_ANALYZED",
      details: { analysisId: record.id, score: analysis.overallScore },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: record.id,
        resumeTitle: record.resumeTitle,
        fileName: record.fileName,
        overallScore: record.overallScore,
        atsScore: record.atsScore,
        skills: analysis.skills,
        strengths: analysis.strengths,
        improvements: analysis.improvements,
        missingKeywords: analysis.missingKeywords,
        bulletSuggestions: analysis.bulletSuggestions,
        createdAt: record.createdAt,
      },
    });
  } catch (error: unknown) {
    console.error("Resume analysis error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to analyze resume." },
      { status: 500 }
    );
  }
}
