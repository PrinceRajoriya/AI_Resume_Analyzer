"use client";

import React, { useState, useEffect } from "react";
import { Info, CheckCircle, AlertTriangle, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";

interface ProviderStatus {
  google: { configured: boolean; clientId: string | null };
  email: { configured: boolean; provider: string; from: string };
  sms: { configured: boolean; provider: string; fromNumber: string | null };
  environment: string;
}

export function DevDiagnosticsBanner() {
  const [isOpen, setIsOpen] = useState(false);
  const [providers, setProviders] = useState<ProviderStatus | null>(null);
  const [devOtp, setDevOtp] = useState<{
    latestEmail?: { to: string; code: string; timestamp: string };
    latestPhone?: { to: string; code: string; timestamp: string };
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    // Fetch provider status
    fetch("/api/auth/session")
      .then((res) => res.json())
      .then((data) => {
        if (data.providers) setProviders(data.providers);
      })
      .catch(() => {});

    // Poll dev-latest in development mode
    const checkDevOtp = () => {
      fetch("/api/auth/dev-latest")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && !data.disabled) setDevOtp(data);
        })
        .catch(() => {});
    };

    checkDevOtp();
    const interval = setInterval(checkDevOtp, 3000);
    return () => clearInterval(interval);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (!providers || providers.environment === "production") {
    return null;
  }

  return (
    <div className="w-full max-w-md mx-auto mt-6 text-xs">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Toggle Bar */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 flex items-center justify-between bg-slate-800/80 hover:bg-slate-800 text-slate-300 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-slate-200">Authentication Providers Status</span>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-900/60 text-indigo-300 border border-indigo-700/50">
              Dev Mode
            </span>
          </div>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Expanded Details */}
        {isOpen && (
          <div className="p-5 space-y-4 bg-slate-950/80 border-t border-slate-800 text-slate-300 font-mono">
            <div className="space-y-2.5 text-xs">
              {/* Google */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  Google OAuth:
                </span>
                {providers.google.configured ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Live Active
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Set in .env.local
                  </span>
                )}
              </div>

              {/* Resend Email */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  Email Delivery (Resend):
                </span>
                {providers.email.configured ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Live Resend API
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Dev Console Dispatch
                  </span>
                )}
              </div>

              {/* Twilio SMS */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-slate-500" />
                  SMS Delivery (Twilio):
                </span>
                {providers.sms.configured ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Live Twilio API
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Dev Console Dispatch
                  </span>
                )}
              </div>
            </div>

            {/* Live Dev OTP Inspector */}
            {(devOtp?.latestEmail || devOtp?.latestPhone) && (
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Recent Generated OTPs:
                </div>

                {devOtp.latestEmail && (
                  <div className="p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-xl flex items-center justify-between">
                    <div className="truncate mr-2">
                      <span className="text-slate-400">Email: </span>
                      <span className="text-white font-bold tracking-wider">{devOtp.latestEmail.code}</span>
                      <span className="text-slate-400 text-xs ml-1">({devOtp.latestEmail.to})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(devOtp.latestEmail!.code)}
                      className="p-1.5 hover:bg-indigo-800/60 rounded-lg text-indigo-300 transition-colors"
                      title="Copy OTP code"
                    >
                      {copiedCode === devOtp.latestEmail.code ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}

                {devOtp.latestPhone && (
                  <div className="p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-xl flex items-center justify-between">
                    <div className="truncate mr-2">
                      <span className="text-slate-400">SMS: </span>
                      <span className="text-white font-bold tracking-wider">{devOtp.latestPhone.code}</span>
                      <span className="text-slate-400 text-xs ml-1">({devOtp.latestPhone.to})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(devOtp.latestPhone!.code)}
                      className="p-1.5 hover:bg-indigo-800/60 rounded-lg text-indigo-300 transition-colors"
                      title="Copy OTP code"
                    >
                      {copiedCode === devOtp.latestPhone.code ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
