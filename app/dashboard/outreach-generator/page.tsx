"use client";

import React, { useState } from "react";
import {
  Send,
  Sparkles,
  Copy,
  Check,
  Mail,
  UserCheck,
  Building,
  RefreshCw,
  Zap,
  MessageSquare,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function OutreachGeneratorPage() {
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [targetCompany, setTargetCompany] = useState("Stripe");
  const [targetRole, setTargetRole] = useState("Staff Cloud & Full-Stack Engineer");
  const [hiringManagerName, setHiringManagerName] = useState("David");
  const [keyMetric, setKeyMetric] = useState("scaled PostgreSQL architectures to support 25k+ concurrent users with 99.99% uptime");

  const [activeTab, setActiveTab] = useState<"RECRUITER" | "MANAGER" | "REFERRAL">("RECRUITER");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const recruiterEmail = `Subject: ${targetRole} @ ${targetCompany} - ${candidateName} (8+ YOE)

Hi ${hiringManagerName || "there"},

I saw ${targetCompany}'s recent opening for the ${targetRole} position and wanted to reach out directly.

I'm an engineer specializing in high-concurrency distributed systems and Next.js/TypeScript web architectures. In my recent role at CloudVenture, I ${keyMetric} and spearheaded Kubernetes micro-frontends serving 3M+ users.

Given ${targetCompany}'s focus on engineering velocity and infrastructure resilience, I would love to connect for a brief 10-minute introductory conversation to discuss how my background can support your roadmap.

Best regards,

${candidateName}
Portfolio / GitHub: github.com/alexrivera`;

  const managerEmail = `Subject: Thoughts on ${targetCompany}'s architecture + ${targetRole} inquiry

Hi ${hiringManagerName},

I’ve been following ${targetCompany}'s engineering work on distributed payment ledgers and was deeply impressed by your team's technical architecture.

I am a ${targetRole} with 8+ years architecting cloud infrastructure. In my recent work, I ${keyMetric} and accelerated deployment turnaround cycles by 4x using event-driven microservices.

I’m particularly excited about ${targetCompany}'s scaling trajectory and would love to share how my experience designing fault-tolerant systems aligns with the challenges your team is currently solving.

Would you be open to a quick 10-minute coffee chat this week?

Cheers,

${candidateName}`;

  const referralMessage = `Hi ${hiringManagerName},

Hope you're having a great week! I came across your profile while researching engineering at ${targetCompany}—your work on cloud architecture looks incredible.

I'm currently looking into the ${targetRole} opening at ${targetCompany}. With 8+ years leading full-stack cloud systems (recently ${keyMetric}), I feel my background aligns closely with the team's mission.

If you have 5 minutes, I’d love to ask a couple quick questions about engineering culture at ${targetCompany}, and would be immensely grateful for a referral if you think it's a mutual fit!

Thanks so much,

${candidateName}`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRegenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
    }, 300);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-950/60 border border-sky-500/30 text-sky-300 text-xs font-bold">
            <Send className="w-4 h-4 text-sky-400" />
            <span>High-Conversion Cold Outreach Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Mail className="w-8 h-8 text-sky-400" />
            <span>AI Recruiter & Manager Outreach Generator</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Generate customized, high-reply-rate emails and LinkedIn DMs for technical recruiters, engineering managers, and peer referrals.
          </p>
        </div>
      </div>

      {/* Inputs */}
      <form onSubmit={handleRegenerate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="outreach-candidate-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Your Name
            </label>
            <input
              id="outreach-candidate-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-sky-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="outreach-target-company" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Company
            </label>
            <input
              id="outreach-target-company"
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-sky-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="outreach-target-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Role
            </label>
            <input
              id="outreach-target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-sky-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="outreach-recipient-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Recipient First Name
            </label>
            <input
              id="outreach-recipient-name"
              type="text"
              value={hiringManagerName}
              onChange={(e) => setHiringManagerName(e.target.value)}
              placeholder="e.g. David, Sarah"
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-sky-500 transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="outreach-key-metric" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Key Metric Proof Point
            </label>
            <input
              id="outreach-key-metric"
              type="text"
              value={keyMetric}
              onChange={(e) => setKeyMetric(e.target.value)}
              placeholder="e.g. scaled PostgreSQL architectures to support 25k+ concurrent users"
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-sky-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-sky-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Tailoring Outreach Messages...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate 3 Targeted Outreach Templates</span>
            </>
          )}
        </button>
      </form>

      {/* Generated Templates Workspace */}
      <div className="space-y-6">
        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("RECRUITER")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "RECRUITER"
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            In-House Recruiter Pitch
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("MANAGER")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "MANAGER"
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Engineering Manager Email
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("REFERRAL")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "REFERRAL"
                ? "bg-sky-600 text-white shadow-md shadow-sky-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Peer Referral Request
          </button>
        </div>

        {/* Selected Output Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span className="text-sm font-bold text-slate-100">
                {activeTab === "RECRUITER" && "Recruiter Outreach Email (3-Paragraph High-Response)"}
                {activeTab === "MANAGER" && "Engineering Manager Direct Outreach (Architecture Focused)"}
                {activeTab === "REFERRAL" && "Peer Referral / LinkedIn DM (Warm Networking)"}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopy(
                  activeTab === "RECRUITER"
                    ? recruiterEmail
                    : activeTab === "MANAGER"
                    ? managerEmail
                    : referralMessage,
                  activeTab
                )
              }
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-2"
            >
              {copiedKey === activeTab ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Template</span>
                </>
              )}
            </button>
          </div>

          <div className="p-6 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
            {activeTab === "RECRUITER" && recruiterEmail}
            {activeTab === "MANAGER" && managerEmail}
            {activeTab === "REFERRAL" && referralMessage}
          </div>
        </div>
      </div>
    </div>
  );
}
