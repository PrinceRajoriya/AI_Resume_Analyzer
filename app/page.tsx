import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, Shield, CheckCircle, Zap, FileText, Lock, Users, Award, TrendingUp } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getServerSession();

  return (
    <div className="min-h-screen flex flex-col bg-[#080c14] text-slate-100 ambient-glow relative selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Navigation */}
      <header className="w-full border-b border-slate-800/80 bg-[#080c14]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white block">ResumeAI</span>
              <span className="text-xs text-indigo-400 font-semibold tracking-wide">Career Intelligence</span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2 hover:scale-[1.02]"
              >
                <span>Go to Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/25 flex items-center gap-2 hover:scale-[1.02]"
              >
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 sm:py-28 text-center max-w-5xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
          <Shield className="w-4 h-4 text-indigo-400" />
          <span>Multi-Channel Authentication & ATS Scoring</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight max-w-4xl leading-[1.12]">
          Next-Gen AI Resume Analyzer & <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-violet-400">
            Career Intelligence Hub
          </span>
        </h1>

        <p className="text-base sm:text-xl text-slate-400 max-w-2xl leading-relaxed mx-auto">
          Benchmark your resume with automated ATS scoring, uncover target job keyword gaps, and generate customized cover letters—secured by enterprise authentication.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto pt-2">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm sm:text-base font-bold rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Open Career Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-7 py-4 bg-slate-900/90 hover:bg-slate-800 text-slate-200 text-sm sm:text-base font-bold rounded-2xl border border-slate-800 transition-all hover:border-slate-700"
          >
            Explore Auth Options
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="pt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left w-full">
          <div className="glass-panel p-8 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-100 text-lg">Multi-Channel Auth</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Google OAuth 2.0, single-use 6-digit Email OTP with Resend, and international SMS OTP with Twilio.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-600/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-100 text-lg">Multi-Identity Linking</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Prevent duplicate accounts and link or unlink Google, Email, and Phone identities seamlessly.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl border border-slate-800/80 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-100 text-lg">ATS Resume Intelligence</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Drag-and-drop PDF/DOCX parsing, ATS readability grading, skill extraction, and action-verb bullet rewrites.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 py-10 px-6 text-center text-xs sm:text-sm text-slate-500">
        <p>© {new Date().getFullYear()} ResumeAI • Advanced Career Intelligence & Authentication Platform</p>
      </footer>
    </div>
  );
}
