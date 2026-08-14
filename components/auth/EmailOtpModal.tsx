"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, ArrowRight, RefreshCw, AlertCircle, CheckCircle2, X, Lock, Key, Copy, Check } from "lucide-react";
import { OtpInput } from "./OtpInput";
import confetti from "canvas-confetti";

interface EmailOtpModalProps {
  isOpen: boolean;
  onClose: () => void;
  linkMode?: boolean;
  onSuccess?: () => void;
}

export function EmailOtpModal({
  isOpen,
  onClose,
  linkMode = false,
  onSuccess,
}: EmailOtpModalProps) {
  const router = useRouter();
  const [step, setStep] = useState<"ENTER_EMAIL" | "ENTER_CODE">("ENTER_EMAIL");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [attemptsRemaining, setAttemptsRemaining] = useState<number | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  // Cooldown timer interval
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Reset modal state when opening/closing
  useEffect(() => {
    if (isOpen) {
      setStep("ENTER_EMAIL");
      setCode("");
      setError(null);
      setIsSuccess(false);
      setAttemptsRemaining(null);
      setDevCodeHint(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setDevCodeHint(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "EMAIL", identifier: cleanEmail }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to send verification email.");
        setIsLoading(false);
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setStep("ENTER_CODE");
      setCode("");

      // In dev mode, fetch the code hint
      fetch("/api/auth/dev-latest")
        .then((r) => r.json())
        .then((dev) => {
          if (dev?.latestEmail?.code) {
            setDevCodeHint(dev.latestEmail.code);
          }
        })
        .catch(() => {});
    } catch {
      setError("Network error. Could not connect to the server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (submittedCode?: string) => {
    const codeToVerify = submittedCode || code;
    if (codeToVerify.length !== 6) return;

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "EMAIL",
          identifier: email.trim().toLowerCase(),
          code: codeToVerify,
          linkMode,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Invalid verification code.");
        if (typeof data.attemptsRemaining === "number") {
          setAttemptsRemaining(data.attemptsRemaining);
        }
        setIsLoading(false);
        return;
      }

      // Success! Trigger celebratory confetti
      setIsSuccess(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });

      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          router.push(data.redirectUrl || "/dashboard");
          router.refresh();
        }
      }, 1000);
    } catch {
      setError("Verification failed due to a network issue.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = (codeToFill: string) => {
    setCode(codeToFill);
    handleVerifyCode(codeToFill);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 shadow-inner">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 tracking-tight">
            {linkMode ? "Link Email Address" : "Continue with Email"}
          </h3>
          <p className="text-sm text-slate-400 mt-1 max-w-xs">
            {step === "ENTER_EMAIL"
              ? "We'll send a secure 6-digit single-use code to your inbox."
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3.5 bg-red-950/40 border border-red-800/60 rounded-xl flex items-start gap-3 text-red-200 text-xs">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{error}</span>
              {attemptsRemaining !== null && (
                <div className="mt-1 font-semibold text-red-300">
                  {attemptsRemaining} attempt{attemptsRemaining === 1 ? "" : "s"} left.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success Alert */}
        {isSuccess && (
          <div className="mb-5 p-3.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl flex items-center gap-3 text-emerald-200 text-xs animate-in zoom-in-95">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Identity verified successfully! Redirecting...</span>
          </div>
        )}

        {/* Step 1: Enter Email */}
        {step === "ENTER_EMAIL" && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label htmlFor="email-input" className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Work or Personal Email
              </label>
              <div className="relative">
                <input
                  id="email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  autoFocus
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-slate-950/60 border border-slate-700/80 rounded-xl text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 transition-colors text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !email}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending secure code...</span>
                </>
              ) : (
                <>
                  <span>Send Verification Code</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Enter Code */}
        {step === "ENTER_CODE" && (
          <div className="space-y-5">
            {/* Dev Mode Code Quick Fill Banner */}
            {devCodeHint && (
              <div className="p-3 bg-indigo-950/60 border border-indigo-500/40 rounded-xl flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="text-slate-300">
                    Your code: <strong className="text-white font-mono text-sm tracking-wider">{devCodeHint}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleAutoFill(devCodeHint)}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-[11px] transition-colors"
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
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying code...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Verify & Sign In</span>
                </>
              )}
            </button>

            {/* Resend & Back controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("ENTER_EMAIL");
                  setCode("");
                  setError(null);
                  setDevCodeHint(null);
                }}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                Change email
              </button>

              <button
                type="button"
                onClick={() => handleSendCode()}
                disabled={cooldown > 0 || isLoading}
                className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
              >
                {cooldown > 0 ? (
                  <span>Resend in {cooldown}s</span>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Security badge footer */}
        <div className="mt-6 pt-4 text-center border-t border-slate-800/50">
          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3 text-slate-500" />
            <span>256-bit encrypted single-use authentication</span>
          </p>
        </div>
      </div>
    </div>
  );
}
