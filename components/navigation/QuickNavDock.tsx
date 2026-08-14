"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  LogIn,
  LayoutDashboard,
  FileCheck2,
  Edit3,
  Mic,
  Settings,
  ShieldAlert,
  ChevronUp,
  ChevronDown,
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

export const SITE_PAGES = [
  {
    name: "Home Landing",
    href: "/",
    icon: Home,
    badge: "Public",
    description: "Marketing landing & feature showcase",
  },
  {
    name: "Sign In & OTP",
    href: "/login",
    icon: LogIn,
    badge: "Auth",
    description: "Google OAuth, Email & SMS OTP",
  },
  {
    name: "Dashboard Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: "App",
    description: "SaaS metrics, recent resumes & status",
  },
  {
    name: "AI Resume Analyzer",
    href: "/dashboard/analyzer",
    icon: FileCheck2,
    badge: "ATS",
    description: "File parsing, ATS score & bullet optimizer",
  },
  {
    name: "Live Resume Builder",
    href: "/dashboard/editor",
    icon: Edit3,
    badge: "Live",
    description: "Real-time interactive scoring editor",
  },
  {
    name: "Job Match Matrix",
    href: "/dashboard/job-matcher",
    icon: Target,
    badge: "Match",
    description: "Job posting keyword gap heatmap",
  },
  {
    name: "A/B Version Compare",
    href: "/dashboard/version-compare",
    icon: GitCompare,
    badge: "Compare",
    description: "Side-by-side ATS delta comparison",
  },
  {
    name: "Mock Interview Studio",
    href: "/dashboard/mock-interview-studio",
    icon: Volume2,
    badge: "Voice",
    description: "Interactive audio practice & STAR evaluator",
  },
  {
    name: "Case Study Generator",
    href: "/dashboard/case-study-generator",
    icon: FileCode,
    badge: "Portfolio",
    description: "System architecture case studies",
  },
  {
    name: "30-60-90 Day Plan",
    href: "/dashboard/onboarding-plan",
    icon: Calendar,
    badge: "Plan",
    description: "Executive strategic onboarding roadmap",
  },
  {
    name: "Reference Check Prep",
    href: "/dashboard/reference-prep",
    icon: UserCheck,
    badge: "References",
    description: "Manager & peer endorsement packets",
  },
  {
    name: "Salary Negotiator",
    href: "/dashboard/salary-negotiator",
    icon: Scale,
    badge: "Offer",
    description: "Counter-offer letters & market benchmarks",
  },
  {
    name: "Career Growth Roadmap",
    href: "/dashboard/career-roadmap",
    icon: TrendingUp,
    badge: "Growth",
    description: "Staff & leadership upskilling milestones",
  },
  {
    name: "Recruiter Outreach",
    href: "/dashboard/outreach-generator",
    icon: Mail,
    badge: "Pitch",
    description: "High-conversion emails & recruiter DMs",
  },
  {
    name: "LinkedIn Optimizer",
    href: "/dashboard/linkedin-optimizer",
    icon: Share2,
    badge: "Profile",
    description: "Headlines, About summary & elevator pitch",
  },
  {
    name: "AI Interview Prep",
    href: "/dashboard/interview-prep",
    icon: Mic,
    badge: "AI",
    description: "Targeted technical & behavioral mock questions",
  },
  {
    name: "Identities & 2FA",
    href: "/dashboard/settings",
    icon: Settings,
    badge: "Security",
    description: "Google, email/phone linking & Authenticator app",
  },
  {
    name: "Audit Telemetry",
    href: "/dashboard/security",
    icon: ShieldAlert,
    badge: "Logs",
    description: "Live security logs & device telemetry",
  },
];

export function QuickNavDock() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-auto select-none">
      {/* Expanded Quick Switcher Menu Panel */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 glass-panel p-4 rounded-3xl border border-slate-700/80 shadow-2xl shadow-black/80 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Compass className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm text-white">Quick Page Navigator</span>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">18 Workspaces</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 max-h-[390px] overflow-y-auto pr-1">
            {SITE_PAGES.map((page) => {
              const Icon = page.icon;
              const isActive = pathname === page.href;

              return (
                <Link
                  key={page.href}
                  href={page.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between p-2.5 rounded-2xl border transition-all ${
                    isActive
                      ? "bg-indigo-600/25 border-indigo-500/50 text-white shadow-sm"
                      : "bg-slate-950/60 border-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-900 border border-slate-800 text-slate-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">{page.name}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate max-w-[170px]">
                        {page.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                    {page.badge}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span>Instant Route Preview</span>
            <span className="text-indigo-400 font-mono font-medium">Click to navigate</span>
          </div>
        </div>
      )}

      {/* Floating Trigger Dock Button */}
      <div className="flex items-center gap-2 bg-[#0d1322]/90 backdrop-blur-xl border border-slate-700/80 p-1.5 rounded-full shadow-2xl shadow-indigo-600/10 hover:border-indigo-500/60 transition-all group">
        {/* Quick icon rail preview */}
        <div className="hidden sm:flex items-center gap-1 pl-2 pr-1">
          {SITE_PAGES.slice(0, 5).map((p) => {
            const Icon = p.icon;
            const isActive = pathname === p.href;
            return (
              <Link
                key={p.href}
                href={p.href}
                className={`p-2 rounded-full transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title={p.name}
              >
                <Icon className="w-4 h-4" />
              </Link>
            );
          })}
        </div>

        {/* Master Open / Close Toggle Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-full shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
          aria-label="Toggle Quick Navigator"
        >
          <Compass className="w-4 h-4" />
          <span>Explore 18 Workspaces</span>
          {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
