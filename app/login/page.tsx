"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail, Smartphone, Sparkles, ShieldCheck, AlertCircle, ArrowRight, RefreshCw, Lock, Key, CheckCircle2, Info } from "lucide-react";
import { OtpInput } from "@/components/auth/OtpInput";
import { CountryCodeSelector, COUNTRIES, CountryItem } from "@/components/auth/CountryCodeSelector";
import confetti from "canvas-confetti";

function SimpleLoginCard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [errorParam, setErrorParam] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<"EMAIL" | "PHONE">("EMAIL");
  
  // Step 1: Input identifier vs Step 2: Input code
  const [step, setStep] = useState<"ENTER_IDENTIFIER" | "ENTER_CODE">("ENTER_IDENTIFIER");
  const [email, setEmail] = useState("");
  const [phone, setPhoneNumber] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<CountryItem>(COUNTRIES[1]); // India +91 / US +1
  const [code, setCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const err = searchParams.get("error");
    if (err) {
      const decoded = decodeURIComponent(err);
      if (decoded.includes("GOOGLE_CLIENT_ID") || decoded.includes("Google sign-in")) {
        setErrorParam("Google Login Setup: Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel to activate Google SSO. Use Email OTP below in the meantime!");
      } else {
        setErrorParam(decoded);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleGoogleSignIn = () => {
    setIsGoogleLoading(true);
    window.location.href = "/api/auth/google";
  };

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setDevCodeHint(null);

    let identifier = "";
    if (authMethod === "EMAIL") {
      identifier = email.trim().toLowerCase();
      if (!identifier || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        setError("Please enter a valid email address.");
        return;
      }
    } else {
      const raw = phone.replace(/[^0-9]/g, "");
      if (!raw || raw.length < 6) {
        setError("Please enter a valid mobile number.");
        return;
      }
      identifier = `${selectedCountry.dialCode}${raw}`;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: authMethod, identifier }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to dispatch verification code.");
        setIsLoading(false);
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setStep("ENTER_CODE");
      setCode("");

      if (data.codeHint) {
        setDevCodeHint(data.codeHint);
      }

      // Also try fetching dev hint as backup
      fetch("/api/auth/dev-latest")
        .then((r) => r.json())
        .then((dev) => {
          if (authMethod === "EMAIL" && dev?.latestEmail?.code) {
            setDevCodeHint(dev.latestEmail.code);
          } else if (authMethod === "PHONE" && dev?.latestPhone?.code) {
            setDevCodeHint(dev.latestPhone.code);
          }
        })
        .catch(() => {});
    } catch {
      setError("Network connection issue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (submittedCode?: string) => {
    const codeToVerify = submittedCode || code;
    if (codeToVerify.length !== 6) return;

    setError(null);
    setIsLoading(true);

    const identifier =
      authMethod === "EMAIL"
        ? email.trim().toLowerCase()
        : `${selectedCountry.dialCode}${phone.replace(/[^0-9]/g, "")}`;

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: authMethod,
          identifier,
          code: codeToVerify,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Invalid verification code.");
        setIsLoading(false);
        return;
      }

      setIsSuccess(true);
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });

      setTimeout(() => {
        router.push(data.redirectUrl || "/dashboard");
        router.refresh();
      }, 800);
    } catch {
      setError("Verification network issue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = (hint: string) => {
    setCode(hint);
    handleVerifyCode(hint);
  };

  return (
    <main className="min-h-screen w-full flex flex-col justify-center items-center px-4 py-12 ambient-glow bg-[#080c14] relative">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-800/90 relative z-10 animate-in fade-in zoom-in-95 duration-300 space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-xl shadow-indigo-600/30">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Sign In to ResumeAI
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {step === "ENTER_IDENTIFIER"
              ? "Access your AI career workspace and ATS resume optimizer."
              : `Enter the 6-digit code sent to ${authMethod === "EMAIL" ? email : phone}`}
          </p>
        </div>

        {/* Global Error Banner */}
        {(errorParam || error) && (
          <div className="p-3.5 bg-amber-950/40 border border-amber-800/80 rounded-2xl flex items-start gap-2.5 text-amber-200 text-xs animate-in fade-in">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error || errorParam}</span>
          </div>
        )}

        {/* Success Banner */}
        {isSuccess && (
          <div className="p-3.5 bg-emerald-950/50 border border-emerald-800 rounded-2xl flex items-center gap-2.5 text-emerald-200 text-xs animate-in zoom-in-95">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Identity verified! Launching your workspace...</span>
          </div>
        )}

        {step === "ENTER_IDENTIFIER" ? (
          <div className="space-y-4">
            {/* 1. Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isLoading}
              className="w-full py-3.5 px-4 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-slate-100 font-bold text-sm rounded-2xl shadow-sm transition-all flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-50 group"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
            </button>

            {/* Divider */}
            <div className="relative py-2 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800/90" />
              </div>
              <span className="relative px-4 bg-slate-900 text-[11px] font-bold uppercase tracking-widest text-slate-500 rounded-full border border-slate-800">
                OR EMAIL OTP
              </span>
            </div>

            {/* Inline Email / Mobile Form */}
            <form onSubmit={handleSendCode} className="space-y-3.5">
              {authMethod === "EMAIL" ? (
                <div>
                  <label htmlFor="simple-email-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Your Email Address
                  </label>
                  <input
                    id="simple-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                    autoFocus
                    disabled={isLoading}
                    className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 placeholder:text-slate-500 text-sm font-medium focus:border-indigo-500 transition-colors"
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="simple-phone-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Mobile Phone Number
                  </label>
                  <div className="flex items-stretch">
                    <CountryCodeSelector
                      selectedCountry={selectedCountry}
                      onSelectCountry={(c) => setSelectedCountry(c)}
                      disabled={isLoading}
                    />
                    <input
                      id="simple-phone-input"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="8690699542"
                      required
                      autoFocus
                      disabled={isLoading}
                      className="flex-1 px-4 py-3 bg-slate-950/80 border border-l-0 border-slate-700/80 rounded-r-2xl text-slate-100 placeholder:text-slate-500 text-sm font-mono focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (authMethod === "EMAIL" ? !email : !phone)}
                className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Dispatching single-use OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Toggle method */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod(authMethod === "EMAIL" ? "PHONE" : "EMAIL");
                  setError(null);
                }}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors font-medium"
              >
                {authMethod === "EMAIL"
                  ? "Prefer SMS? Use Mobile Phone Number →"
                  : "Prefer Email? Use Email Address →"}
              </button>
            </div>
          </div>
        ) : (
          /* Step 2: Direct OTP Verification */
          <div className="space-y-5 animate-in fade-in">
            {/* Live Mode Code Auto-Fill Banner */}
            {devCodeHint && (
              <div className="p-3.5 bg-indigo-950/80 border border-indigo-500/50 rounded-2xl flex items-center justify-between gap-2 text-xs shadow-lg">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="text-slate-300">
                    Live Demo Code: <strong className="text-white font-mono text-sm tracking-wider">{devCodeHint}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleAutoFill(devCodeHint)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors shadow-sm active:scale-95"
                >
                  Auto-fill & Login
                </button>
              </div>
            )}

            <div>
              <OtpInput
                value={code}
                onChange={(val) => {
                  setCode(val);
                  setError(null);
                }}
                onComplete={(completedCode) => handleVerifyCode(completedCode)}
                disabled={isLoading || isSuccess}
                hasError={Boolean(error)}
              />
            </div>

            <button
              type="button"
              onClick={() => handleVerifyCode()}
              disabled={isLoading || code.length !== 6 || isSuccess}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Verify & Sign In</span>
                </>
              )}
            </button>

            {/* Back & Resend */}
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setStep("ENTER_IDENTIFIER");
                  setCode("");
                  setError(null);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                ← Change {authMethod === "EMAIL" ? "Email" : "Phone"}
              </button>

              <button
                type="button"
                onClick={() => handleSendCode()}
                disabled={cooldown > 0 || isLoading}
                className="text-indigo-400 hover:text-indigo-300 font-semibold disabled:opacity-40"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend Code"}
              </button>
            </div>
          </div>
        )}

        {/* Security Footer */}
        <div className="pt-4 border-t border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>256-bit encrypted authentication</span>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080c14]" />}>
      <SimpleLoginCard />
    </Suspense>
  );
}
