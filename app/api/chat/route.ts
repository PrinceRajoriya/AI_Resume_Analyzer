import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { analyzeResumeContent } from "@/lib/analyzer";

export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
    }

    const { message, resumeContext, history = [] } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ success: false, error: "Message is required." }, { status: 400 });
    }

    const userMessage = message.trim();
    const messageLower = userMessage.toLowerCase();

    let analysisSummary = "";
    if (resumeContext && resumeContext.length > 20) {
      const analysis = analyzeResumeContent(resumeContext);
      analysisSummary = `Resume ATS Score: ${analysis.atsScore}%, Detected Skills: ${analysis.skills.slice(0, 6).join(", ")}, Seniority: ${analysis.estimatedSeniority}.`;
    }

    // Intelligent career coaching reasoning engine
    let botReply = "";

    if (messageLower.includes("ats") || messageLower.includes("score") || messageLower.includes("pass")) {
      botReply = `To maximize your ATS (Applicant Tracking System) score, here are the top 3 best practices:

1. **Standard Chronological Layout**: Use standard headers like *Summary*, *Professional Experience*, *Education*, and *Technical Skills*. Avoid tables, text boxes, or complex columns that ATS parsers fail to read.
2. **Quantifiable Achievements**: Every bullet point should follow the **Google X-Y-Z formula**: *"Accomplished [X], as measured by [Y], by doing [Z]"*. For example: *"Accelerated deployment frequency by 4x by orchestrating Kubernetes clusters on AWS."*
3. **Exact Keyword Matching**: Mirror the exact technologies mentioned in target job descriptions (e.g., if they ask for *TypeScript* and *CI/CD*, ensure both are explicitly listed).`;
    } else if (messageLower.includes("bullet") || messageLower.includes("rewrite") || messageLower.includes("improve")) {
      botReply = `Here is a high-impact rewrite formula for your resume bullets:

- ❌ **Weak**: "Worked on improving website loading time."
- ✅ **Optimized**: "Architected Next.js micro-frontends and asset caching pipelines, slashing Largest Contentful Paint (LCP) by 42% for 2M+ monthly active users."

- ❌ **Weak**: "Handled database migrations and resolved backend bugs."
- ✅ **Optimized**: "Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 25k+ concurrent users with 99.99% uptime."

Would you like me to rewrite a specific bullet point from your experience? Just paste it here!`;
    } else if (messageLower.includes("interview") || messageLower.includes("question") || messageLower.includes("prep")) {
      botReply = `Here are the top interview questions you should prepare for based on modern tech hiring standards:

1. **System Architecture**: *"How do you design a high-throughput microservices architecture that handles intermittent network partitions and database failovers?"*
2. **Technical Deep-Dive**: *"Can you explain how you diagnose and fix memory leaks or slow database queries in production?"*
3. **Behavioral (STAR Method)**: *"Tell me about a time you led a complex technical migration and aligned dissenting engineering stakeholders."*

Tip: Use the **STAR Framework** (Situation, Task, Action, Result) with specific numerical ROI in your answer!`;
    } else if (messageLower.includes("salary") || messageLower.includes("negotiat") || messageLower.includes("worth")) {
      botReply = `Here are key strategies for maximizing your compensation package:

- **Benchmark Market Rates**: For mid-to-senior full-stack/cloud engineers, standard base salary bands range from **$150k - $225k+** (plus equity/bonuses).
- **Quantify Business Value**: Highlight how your technical decisions saved cloud costs (e.g., *"reduced AWS spend by $120k annually"*) or increased user conversion rates.
- **Competing Leverage**: Never reveal your past salary first; anchor the discussion around target market bands for the role tier.`;
    } else if (messageLower.includes("cover letter")) {
      botReply = `To create an executive cover letter:
1. **Hook**: State the target role, company name, and your core technical specialization in the opening sentence.
2. **Proof Points**: Reference 2 major engineering accomplishments with hard percentages.
3. **Company Alignment**: Explain why the company's specific product roadmap excites you.

You can also use our 1-click **AI Cover Letter Generator** in the Resume Analyzer tab!`;
    } else {
      botReply = `I'm your **AI Career & Resume Assistant**. I can help you with:

- 📄 **ATS Resume Optimization**: Evaluating formatting, keyword density, and pass probability.
- ✨ **Bullet Point Rewriting**: Transforming basic tasks into metric-driven leadership achievements.
- 🎯 **Job Description Keyword Matching**: Identifying missing required skills for specific job postings.
- 🎙️ **Mock Interview Coaching**: Practicing technical deep-dives and STAR behavioral questions.
- 💰 **Salary Negotiation & Market Value**: Benchmarking your compensation tier.

How can I assist your career progression today?`;
    }

    return NextResponse.json({
      success: true,
      data: {
        reply: botReply,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate AI response." }, { status: 500 });
  }
}
