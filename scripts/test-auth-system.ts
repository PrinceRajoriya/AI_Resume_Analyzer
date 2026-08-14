import { generateNumericOtp, hashOtp, createOtpToken, verifyOtpToken } from "../lib/auth/otp";
import { checkRateLimit } from "../lib/auth/rate-limit";
import { generateSessionToken, parseDeviceInfo } from "../lib/auth/session";
import { analyzeResumeContent } from "../lib/analyzer";
import { db } from "../lib/db";

async function runSystemVerification() {
  console.log("===============================================================");
  console.log("🔒 RUNNING PRODUCTION AUTHENTICATION & SECURITY TEST SUITE");
  console.log("===============================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Test OTP Generation & Hashing
    console.log("--- 1. Cryptographic OTP & Hashing Tests ---");
    const otp = generateNumericOtp();
    assert(/^\d{6}$/.test(otp), "Generated OTP is exactly 6 digits");

    const email = "testuser@production.com";
    const hash1 = hashOtp(otp, email);
    const hash2 = hashOtp(otp, email);
    assert(hash1 === hash2, "Hashing is deterministic for identical code & identifier");
    assert(hash1 !== otp, "Hashed code is cryptographically transformed (SHA-256 HMAC)");

    // 2. Test OTP Lifecycle, Expiry & Single-Use
    console.log("\n--- 2. Database OTP Token Lifecycle Tests ---");
    const createdOtp = await createOtpToken(email, "EMAIL", "127.0.0.1");
    assert(createdOtp.success && Boolean(createdOtp.data?.code), "Successfully generated and stored OTP record");

    // Cooldown test
    const immediateResend = await createOtpToken(email, "EMAIL", "127.0.0.1");
    assert(!immediateResend.success && (immediateResend.retryAfter ?? 0) > 0, "60-second resend cooldown strictly enforced");

    // Verification - wrong code test
    const badVerify = await verifyOtpToken(email, "000000", "EMAIL");
    assert(!badVerify.success && badVerify.attemptsRemaining === 2, "Wrong code decreases attempt counter (2 remaining)");

    // Correct verification
    const correctCode = createdOtp.data!.code;
    const goodVerify = await verifyOtpToken(email, correctCode, "EMAIL");
    assert(goodVerify.success, "Correct 6-digit OTP code verified successfully");

    // Single-use replay attack defense test
    const replayVerify = await verifyOtpToken(email, correctCode, "EMAIL");
    assert(!replayVerify.success, "Single-use validation: Replayed verified code is rejected");

    // 3. Sliding Window Rate Limiting Test
    console.log("\n--- 3. Sliding-Window Rate Limiting & Anti-Abuse Tests ---");
    const testIpKey = `test:rate:${Date.now()}`;
    const rl1 = await checkRateLimit(testIpKey, 3, 60);
    const rl2 = await checkRateLimit(testIpKey, 3, 60);
    const rl3 = await checkRateLimit(testIpKey, 3, 60);
    const rl4 = await checkRateLimit(testIpKey, 3, 60);

    assert(rl1.success && rl1.remaining === 2, "Rate limit point 1 accepted");
    assert(rl2.success && rl2.remaining === 1, "Rate limit point 2 accepted");
    assert(rl3.success && rl3.remaining === 0, "Rate limit point 3 accepted");
    assert(!rl4.success && (rl4.retryAfterSeconds ?? 0) > 0, "Rate limit point 4 blocked (threshold exceeded)");

    // 4. Session Token & User Agent Parsing
    console.log("\n--- 4. Session Engine Tests ---");
    const token = generateSessionToken();
    assert(token.length === 64, "256-bit cryptographically secure session token generated");

    const chromeWindows = parseDeviceInfo("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
    assert(chromeWindows === "Chrome on Windows", "Device info parser identified Chrome on Windows");

    const safariMac = parseDeviceInfo("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15");
    assert(safariMac === "Safari on macOS", "Device info parser identified Safari on macOS");

    // 5. AI Resume Analyzer Engine Test
    console.log("\n--- 5. AI Resume Analyzer Engine Tests ---");
    const testResumeText = `SENIOR FULL STACK ENGINEER
TypeScript, Next.js, React, Node.js, AWS, Docker, Kubernetes, PostgreSQL
- Architected Next.js micro-frontends slashing Largest Contentful Paint by 42% for 2M+ users.
- Engineered PostgreSQL indexing strategies supporting 10k+ concurrent users with 99.98% uptime.
- Spearheaded Kubernetes cluster deployments on AWS EKS accelerating cycle by 3.5x.`;

    const analysis = analyzeResumeContent(testResumeText, "Looking for Next.js, TypeScript, AWS, Docker engineer");
    assert(analysis.overallScore >= 70, `Overall score is calculated (${analysis.overallScore}/100)`);
    assert(analysis.atsScore >= 70, `ATS score is calculated (${analysis.atsScore}/100)`);
    assert(analysis.skills.length >= 4, `Extracted skills count (${analysis.skills.length})`);
    assert(analysis.bulletSuggestions.length > 0, "Generated AI bullet point rewriter suggestions");

    console.log("\n===============================================================");
    console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("===============================================================\n");

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error("Test execution error:", err);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

runSystemVerification();
