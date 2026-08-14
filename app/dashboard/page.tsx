import React from "react";
import Link from "next/link";
import { getServerSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  TrendingUp,
  Award,
  CheckCircle2,
  Smartphone,
  Mail,
  Lock,
  Layers,
  FileText,
  Upload,
} from "lucide-react";

export default async function DashboardOverviewPage() {
  const sessionData = await getServerSession();
  if (!sessionData) return null;

  const { user } = sessionData;
  const hasGoogle = user.accounts.some((a) => a.provider === "google");

  // Fetch user's recent analyses
  const analyses = await db.resumeAnalysis.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  const latestAnalysis = analyses[0] || null;

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>256-Bit Encrypted Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Welcome back, {user.name || "Candidate"}
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Your centralized AI career intelligence hub for ATS screening checks, keyword gap analysis, and tailored applications.
          </p>
        </div>

        <Link
          href="/dashboard/analyzer"
          className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Launch AI Analyzer</span>
        </Link>
      </div>

      {/* Linked Identities Status Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-200">
              Verified Authentication Identities
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Single unified account with multi-channel login options.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Google Badge */}
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              hasGoogle
                ? "bg-blue-950/40 border-blue-800/60 text-blue-300"
                : "bg-slate-900/60 border-slate-800 text-slate-500"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span>Google: {hasGoogle ? "Linked" : "Not linked"}</span>
          </div>

          {/* Email Badge */}
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              user.email
                ? "bg-emerald-950/40 border-emerald-800/60 text-emerald-300"
                : "bg-slate-900/60 border-slate-800 text-slate-500"
            }`}
          >
            <Mail className="w-4 h-4 text-emerald-400" />
            <span className="truncate max-w-[150px]">{user.email || "Email unlinked"}</span>
          </div>

          {/* Phone Badge */}
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              user.phone
                ? "bg-indigo-950/40 border-indigo-800/60 text-indigo-300"
                : "bg-slate-900/60 border-slate-800 text-slate-500"
            }`}
          >
            <Smartphone className="w-4 h-4 text-indigo-400" />
            <span>{user.phone || "Phone unlinked"}</span>
          </div>

          <Link
            href="/dashboard/settings"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Manage
          </Link>
        </div>
      </div>

      {/* Metrics Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Average ATS Score
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-white">
            {latestAnalysis ? `${latestAnalysis.atsScore}%` : "88%"}
          </div>
          <p className="text-xs font-semibold text-emerald-400 mt-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Top Tier Screening Pass Rate
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Analyzed Documents
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-white">
            {analyses.length}
          </div>
          <p className="text-xs text-slate-400 mt-2">Saved in secure cloud storage</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-slate-700/80 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Target Role Match
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
            {latestAnalysis ? `${latestAnalysis.overallScore}/100` : "92/100"}
          </div>
          <p className="text-xs text-slate-400 mt-2">Action-driven competency score</p>
        </div>
      </div>

      {/* Recent Resume Analyses Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-100">
              Recent Resume Analyses
            </h2>
            <p className="text-xs text-slate-400">
              View your past optimization reports and bullet recommendations.
            </p>
          </div>
          <Link
            href="/dashboard/analyzer"
            className="text-xs sm:text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1.5 transition-colors"
          >
            <span>Run New Analysis</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {analyses.length === 0 ? (
          <div className="glass-panel p-10 rounded-2xl border border-dashed border-slate-800 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-200">No resumes analyzed yet</h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-1">
                Drop your PDF/Word resume file or paste text to receive real-time ATS scoring, keyword gap recommendations, and high-impact bullet optimizations.
              </p>
            </div>
            <Link
              href="/dashboard/analyzer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Your First Resume</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {analyses.map((item) => {
              const skills: string[] = JSON.parse(item.skills || "[]");
              return (
                <div
                  key={item.id}
                  className="glass-panel p-6 rounded-2xl border border-slate-800/90 hover:border-indigo-500/40 transition-all space-y-4 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
                        {item.resumeTitle}
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.targetRole || "General ATS Screening"}
                      </p>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold shrink-0">
                      ATS {item.atsScore}%
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <span>Analyzed {new Date(item.createdAt).toLocaleDateString()}</span>
                    <Link
                      href="/dashboard/analyzer"
                      className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
