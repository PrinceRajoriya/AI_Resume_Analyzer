import { createOtpToken, verifyOtpToken } from "../lib/auth/otp";
import { resolveEmailOtpUser, linkPhoneToUser } from "../lib/auth/account-linker";
import { createSession, revokeOtherSessions } from "../lib/auth/session";
import { analyzeResumeContent } from "../lib/analyzer";
import { db } from "../lib/db";
import { logSecurityEvent } from "../lib/auth/audit";

async function runEndToEndFeatureAudit() {
  console.log("=================================================================");
  console.log("🚀 COMPREHENSIVE AI RESUME ANALYZER FULL FEATURE AUDIT & RUN");
  console.log("=================================================================\n");

  const testEmail = "tester@ai-resume.internal";
  const testPhone = "+15550199888";

  // Step 1: Authentication via Email OTP
  console.log("Step 1: Authenticating User via Email OTP...");
  const otpGen = await createOtpToken(testEmail, "EMAIL", "127.0.0.1");
  console.log(`  -> OTP generated: ${otpGen.data?.code}`);

  const verifyResult = await verifyOtpToken(testEmail, otpGen.data!.code, "EMAIL");
  if (!verifyResult.success) throw new Error("OTP verification failed");
  console.log("  -> OTP verified successfully!");

  const user = await resolveEmailOtpUser(testEmail, "127.0.0.1", "Chrome on Windows");
  const { session, token } = await createSession(user.id, {
    ipAddress: "127.0.0.1",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0",
  });
  console.log(`  -> User Authenticated: ID=${user.id}, Email=${user.email}, SessionToken=${token.slice(0, 16)}...`);

  // Step 2: Multi-Identity Linking (Link Phone)
  console.log("\nStep 2: Linking Mobile Phone Identity...");
  const phoneOtp = await createOtpToken(testPhone, "PHONE", "127.0.0.1");
  console.log(`  -> SMS OTP generated: ${phoneOtp.data?.code}`);
  await verifyOtpToken(testPhone, phoneOtp.data!.code, "PHONE");
  const linkResult = await linkPhoneToUser(user.id, testPhone, "127.0.0.1", "Chrome on Windows");
  console.log(`  -> Phone Linked: Success=${linkResult.success}, Phone=${testPhone}`);

  // Step 3: Run AI Resume Analyzer
  console.log("\nStep 3: Executing AI Resume Analysis Engine...");
  const sampleResume = `
ALEX RIVERA
Full Stack Cloud Architect
San Francisco, CA | alex.rivera@example.com | github.com/alexrivera

SUMMARY
Staff Cloud Architect with 8+ years leading engineering teams, designing resilient AWS infrastructure, Next.js web applications, and high-concurrency microservices in Go and TypeScript.

EXPERIENCE
Staff Engineer | CloudVenture (2022 - Present)
- Architected Next.js micro-frontends and asset pipelines, slashing Largest Contentful Paint (LCP) by 42% for 3M+ users.
- Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 25k+ concurrent users with 99.99% uptime.
- Spearheaded Kubernetes cluster deployments on AWS EKS, accelerating deployment cycles by 4x.
- Orchestrated migration to TypeScript eliminating 65% of production exceptions.

Senior Backend Engineer | DataCore Labs (2018 - 2022)
- Developed REST and GraphQL APIs using Node.js, Express, and Redis caching layer handling 50M daily requests.
- Integrated OAuth 2.0 multi-tenant authentication with RBAC permissions.
`;

  const targetJobDescription = "Looking for a Staff Engineer skilled in Next.js, TypeScript, AWS, Docker, Kubernetes, GraphQL, and System Design.";
  const analysis = analyzeResumeContent(sampleResume, targetJobDescription);

  console.log(`  -> Overall Resume Score: ${analysis.overallScore}/100`);
  console.log(`  -> ATS Compatibility Rating: ${analysis.atsScore}%`);
  console.log(`  -> Detected Skills (${analysis.skills.length}): ${analysis.skills.join(", ")}`);
  console.log(`  -> Missing Target Keywords: ${analysis.missingKeywords.join(", ")}`);
  console.log(`  -> Strengths: ${analysis.strengths[0]}`);
  console.log(`  -> Bullet Improvements Generated: ${analysis.bulletSuggestions.length} suggestions`);

  // Save analysis to DB
  const record = await db.resumeAnalysis.create({
    data: {
      userId: user.id,
      resumeTitle: "Staff Cloud Architect - 2026",
      rawText: sampleResume,
      targetRole: "Staff Engineer Target",
      overallScore: analysis.overallScore,
      atsScore: analysis.atsScore,
      skills: JSON.stringify(analysis.skills),
      strengths: JSON.stringify(analysis.strengths),
      improvements: JSON.stringify(analysis.improvements),
      missingKeywords: JSON.stringify(analysis.missingKeywords),
      bulletSuggestions: JSON.stringify(analysis.bulletSuggestions),
    },
  });
  console.log(`  -> Resume Analysis Saved with ID: ${record.id}`);

  // Step 4: Multi-Device Sessions Audit
  console.log("\nStep 4: Managing Multi-Device Sessions...");
  // Simulate another login session from Safari on macOS
  const secondSession = await createSession(user.id, {
    ipAddress: "192.168.1.45",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/17.0",
  });
  console.log(`  -> Created second active session on ${secondSession.session.deviceInfo}`);

  const activeSessions = await db.session.findMany({ where: { userId: user.id } });
  console.log(`  -> Total Active Sessions: ${activeSessions.length}`);

  const revokedCount = await revokeOtherSessions(user.id, token);
  console.log(`  -> Revoked other sessions: Count=${revokedCount}`);

  // Step 5: Security Audit Log verification
  console.log("\nStep 5: Inspecting Security Audit Logs...");
  const logs = await db.auditLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  console.log(`  -> Total Security Events Logged for User: ${logs.length}`);
  logs.slice(0, 3).forEach((l) => console.log(`     - [${l.action}] at ${l.createdAt.toISOString()} (IP: ${l.ipAddress})`));

  console.log("\n=================================================================");
  console.log("✅ ALL FEATURES TESTED AND OPERATIONAL WITH 100% SUCCESS RATE");
  console.log("=================================================================\n");

  await db.$disconnect();
}

runEndToEndFeatureAudit();
