import React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "@/lib/auth/session";
import {
  Sparkles,
  LayoutDashboard,
  FileCheck2,
  Edit3,
  Mic,
  Settings,
  ShieldAlert,
  Zap,
  Target,
  Share2,
  TrendingUp,
  Mail,
  Scale,
  GitCompare,
  Volume2,
  FileCode,
  UserCheck,
  Calendar,
} from "lucide-react";
import { SignOutButton } from "@/components/auth/SignOutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionData = await getServerSession();

  if (!sessionData) {
    redirect("/login");
  }

  const { user } = sessionData;

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-72 bg-[#0d1322] border-r border-slate-800/80 flex flex-col justify-between shrink-0 p-5 sticky top-0 md:h-screen z-20 overflow-y-auto">
        <div className="space-y-5">
          {/* Brand Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 px-2 py-2 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">
                ResumeAI
              </span>
              <span className="text-xs text-indigo-400 font-semibold tracking-wide flex items-center gap-1">
                <Zap className="w-3 h-3" /> Career Intelligence
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1 font-medium text-xs sm:text-sm">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <LayoutDashboard className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              <span>Workspace Overview</span>
            </Link>

            <Link
              href="/dashboard/analyzer"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <FileCheck2 className="w-4 h-4 text-indigo-400" />
              <span>AI Resume Analyzer</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-indigo-500/30 text-indigo-200 rounded-full">
                ATS
              </span>
            </Link>

            <Link
              href="/dashboard/editor"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Edit3 className="w-4 h-4 text-emerald-400" />
              <span>Live Resume Builder</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                Live
              </span>
            </Link>

            <Link
              href="/dashboard/job-matcher"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Target className="w-4 h-4 text-amber-400" />
              <span>Job Match Matrix</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 rounded-full">
                Fit
              </span>
            </Link>

            <Link
              href="/dashboard/version-compare"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <GitCompare className="w-4 h-4 text-violet-400" />
              <span>A/B Version Compare</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-violet-500/20 text-violet-300 rounded-full">
                Diff
              </span>
            </Link>

            <Link
              href="/dashboard/mock-interview-studio"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Volume2 className="w-4 h-4 text-purple-400" />
              <span>Mock Voice Studio</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-purple-500/20 text-purple-300 rounded-full">
                Audio
              </span>
            </Link>

            <Link
              href="/dashboard/case-study-generator"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <FileCode className="w-4 h-4 text-indigo-400" />
              <span>Case Study Generator</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 rounded-full">
                Portfolio
              </span>
            </Link>

            <Link
              href="/dashboard/onboarding-plan"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span>30-60-90 Day Plan</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                Plan
              </span>
            </Link>

            <Link
              href="/dashboard/reference-prep"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <UserCheck className="w-4 h-4 text-sky-400" />
              <span>Reference Check Prep</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-sky-500/20 text-sky-300 rounded-full">
                Refs
              </span>
            </Link>

            <Link
              href="/dashboard/salary-negotiator"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>Salary Negotiator</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                Offer
              </span>
            </Link>

            <Link
              href="/dashboard/career-roadmap"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Career Roadmap</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full">
                Growth
              </span>
            </Link>

            <Link
              href="/dashboard/outreach-generator"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Mail className="w-4 h-4 text-sky-400" />
              <span>Recruiter Outreach</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-sky-500/20 text-sky-300 rounded-full">
                Pitch
              </span>
            </Link>

            <Link
              href="/dashboard/linkedin-optimizer"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Share2 className="w-4 h-4 text-blue-400" />
              <span>LinkedIn Optimizer</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-blue-500/20 text-blue-300 rounded-full">
                AI
              </span>
            </Link>

            <Link
              href="/dashboard/interview-prep"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Mic className="w-4 h-4 text-violet-400" />
              <span>AI Interview Prep</span>
              <span className="ml-auto px-2 py-0.5 text-[10px] font-bold bg-violet-500/20 text-violet-300 rounded-full">
                Mock
              </span>
            </Link>

            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <Settings className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              <span>Identities & 2FA</span>
            </Link>

            <Link
              href="/dashboard/security"
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all group"
            >
              <ShieldAlert className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
              <span>Security & Audit</span>
            </Link>
          </nav>
        </div>

        {/* User Profile Card & Sign Out */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3 mt-4">
          <div className="p-3 bg-slate-900/90 border border-slate-800/90 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 font-bold text-xs">
                {(user.name?.[0] || user.email?.[0] || "U").toUpperCase()}
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-xs font-bold text-slate-200 truncate">
                  {user.name || (user.email ? user.email.split("@")[0] : "Verified Candidate")}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span className="text-[11px] text-slate-400 font-mono truncate">
                    {user.email || user.phone || "Active"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto min-h-screen bg-[#080c14] ambient-glow p-5 sm:p-10">
        <div className="max-w-6xl mx-auto space-y-8">{children}</div>
      </main>
    </div>
  );
}
