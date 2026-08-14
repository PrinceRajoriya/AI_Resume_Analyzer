"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, Key, RefreshCw, AlertCircle, CheckCircle2, X, Lock } from "lucide-react";
import { OtpInput } from "./OtpInput";
import confetti from "canvas-confetti";

interface TotpSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function TotpSetupModal({ isOpen, onClose, onSuccess }: TotpSetupModalProps) {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCode("");
      setError(null);
      setIsSuccess(false);
      setIsLoading(true);

      fetch("/api/user/totp")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            setQrCode(data.data.qrCodeDataUrl);
            setSecret(data.data.secret);
          } else {
            setError(data.error || "Failed to initialize 2FA.");
          }
        })
        .catch(() => setError("Network error loading 2FA setup."))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVerify = async (codeToVerify?: string) => {
    const inputCode = codeToVerify || code;
    if (inputCode.length !== 6) return;

    setIsVerifying(true);
    setError(null);

    try {
      const res = await fetch("/api/user/totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inputCode }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Invalid code. Please try again.");
        setIsVerifying(false);
        return;
      }

      setIsSuccess(true);
      confetti({
        particleCount: 70,
        spread: 55,
        origin: { y: 0.6 },
      });

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1200);
    } catch {
      setError("Network issue verifying 2FA code.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-3 shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-100 tracking-tight">
            Authenticator App (2FA)
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Scan the QR code with Google Authenticator, Authy, or 1Password.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-red-950/40 border border-red-800/60 rounded-xl text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isSuccess && (
          <div className="mb-4 p-3.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-emerald-200 text-xs flex items-center gap-2 animate-in zoom-in-95">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>2FA successfully enabled!</span>
          </div>
        )}

        {isLoading ? (
          <div className="py-12 text-center">
            <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin mx-auto mb-2" />
            <span className="text-xs text-slate-400">Generating secure QR code...</span>
          </div>
        ) : (
          <div className="space-y-5">
            {/* QR Code */}
            {qrCode && (
              <div className="flex flex-col items-center justify-center bg-white p-3 rounded-2xl w-fit mx-auto shadow-lg">
                <img src={qrCode} alt="TOTP QR Code" className="w-44 h-44 rounded-lg" />
              </div>
            )}

            {/* Secret key fallback */}
            {secret && (
              <div className="text-center">
                <span className="text-[11px] text-slate-500 block mb-1">Or enter manual key:</span>
                <code className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-indigo-300 font-mono text-xs select-all">
                  {secret}
                </code>
              </div>
            )}

            {/* 6-digit verification */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <label className="block text-center text-xs font-semibold text-slate-300">
                Enter the 6-digit code from your app:
              </label>
              <OtpInput
                value={code}
                onChange={(val) => {
                  setCode(val);
                  setError(null);
                }}
                onComplete={(completed) => handleVerify(completed)}
                disabled={isVerifying || isSuccess}
                hasError={Boolean(error)}
              />
            </div>

            <button
              type="button"
              onClick={() => handleVerify()}
              disabled={isVerifying || code.length !== 6 || isSuccess}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying 2FA Code...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Enable 2-Factor Authentication</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
