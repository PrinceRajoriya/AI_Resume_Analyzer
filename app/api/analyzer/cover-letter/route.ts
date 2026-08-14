import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { generateCoverLetter } from "@/lib/cover-letter";
import { analyzeResumeContent } from "@/lib/analyzer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { resumeText, targetCompany, targetRole, jobDescription } = await req.json();

    if (!resumeText || resumeText.trim().length < 20) {
      return NextResponse.json(
        { success: false, error: "Please provide resume content." },
        { status: 400 }
      );
    }

    const analysis = analyzeResumeContent(resumeText, jobDescription);
    const candidateName = session.user.name || "Candidate";

    const coverLetter = generateCoverLetter({
      candidateName,
      candidateEmail: session.user.email || undefined,
      candidatePhone: session.user.phone || undefined,
      targetCompany: targetCompany || "Tech Team",
      targetRole: targetRole || "Software Engineering Role",
      jobDescription,
      skills: analysis.skills,
      resumeText,
    });

    return NextResponse.json({
      success: true,
      data: {
        coverLetter,
        targetRole,
        targetCompany,
      },
    });
  } catch (error: unknown) {
    console.error("Cover letter error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate cover letter." },
      { status: 500 }
    );
  }
}
