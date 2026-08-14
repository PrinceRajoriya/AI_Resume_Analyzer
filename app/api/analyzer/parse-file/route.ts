import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { parseResumeFile } from "@/lib/file-parser";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file uploaded." }, { status: 400 });
    }

    // Limit file size to 10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 10MB limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { text, wordCount } = await parseResumeFile(buffer, file.name);

    if (!text || text.length < 20) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not extract sufficient text from this document. Please ensure it is not password protected or an empty scan.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      fileName: file.name,
      wordCount,
      text,
    });
  } catch (error: unknown) {
    console.error("File parse error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to parse document." },
      { status: 500 }
    );
  }
}
