"use client";

import React, { useState } from "react";
import {
  Users,
  Sparkles,
  Award,
  CheckCircle2,
  Copy,
  Check,
  Mail,
  UserCheck,
  Building,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function ReferencePrepPage() {
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [targetCompany, setTargetCompany] = useState("Stripe");
  const [targetRole, setTargetRole] = useState("Staff Cloud & Full-Stack Architect");
  const [referenceName, setReferenceName] = useState("Marcus Vance");
  const [referenceRole, setReferenceRole] = useState("VP of Engineering (Former Manager)");
  const [keyProject, setKeyProject] = useState("the high-throughput telemetry migration and PostgreSQL scaling project");

  const [activeTab, setActiveTab] = useState<"MANAGER" | "PEER" | "PRODUCT">("MANAGER");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const managerBriefing = `Hi ${referenceName},

Hope you're having a wonderful week!

I’m currently in the final interview stages with ${targetCompany} for the ${targetRole} position, and they would love to speak with a previous engineering manager as part of their reference check.

I’ve shared your contact information with their hiring team. To make this as easy as possible for you, here is a quick summary of the key themes they are interested in:

1. Technical Leadership & Reliability:
- Leading ${keyProject} where we scaled the infrastructure to support 25k+ concurrent users with 99.99% uptime.
- Mentoring senior engineers and conducting rigorous architectural design reviews.

2. Problem-Solving & Velocity:
- Driving proactive performance optimizations and reducing cloud infrastructure costs by $120k annually.

Please let me know if you need any additional context. Thank you so much for your support and partnership!

Warm regards,

${candidateName}`;

  const peerBriefing = `Hi ${referenceName},

Hope all is well with you!

I’m wrapping up the final interview round at ${targetCompany} for a ${targetRole} role, and they asked to connect with a senior engineering peer who collaborated closely with me.

They’ll likely ask about our teamwork on ${keyProject}, code quality standards, and how we tackled complex system design trade-offs.

Key highlights if helpful:
- Collaborating on the event-driven microservices architecture and zero-downtime database migrations.
- Driving pair programming, unblocking fellow engineers, and championing high test coverage.

Thank you so much for taking the time to speak with them!

Best,

${candidateName}`;

  const productBriefing = `Hi ${referenceName},

Hope you're doing well!

I’m in the final stages of the hiring process with ${targetCompany} for the ${targetRole} role, and they would love to get a cross-functional perspective on our product/engineering collaboration.

They will likely focus on:
- How we translated complex user requirements into deliverable engineering roadmaps on ${keyProject}.
- Transparent communication regarding technical trade-offs, scope management, and on-time delivery.

Thank you so much for being willing to provide a reference!

Cheers,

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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Executive Reference Preparation Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <UserCheck className="w-8 h-8 text-indigo-400" />
            <span>AI Reference Check Briefing Generator</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Arm your professional references with structured talking points and project metrics tailored to maximize your final hiring committee endorsement.
          </p>
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleRegenerate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="ref-candidate-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Your Name
            </label>
            <input
              id="ref-candidate-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="ref-target-company" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Company
            </label>
            <input
              id="ref-target-company"
              type="text"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="ref-target-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Role
            </label>
            <input
              id="ref-target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="ref-reference-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Reference Name
            </label>
            <input
              id="ref-reference-name"
              type="text"
              value={referenceName}
              onChange={(e) => setReferenceName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="ref-key-project" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Key Shared Project / Milestone
            </label>
            <input
              id="ref-key-project"
              type="text"
              value={keyProject}
              onChange={(e) => setKeyProject(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Tailoring Reference Briefings...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate 3 Targeted Reference Packets</span>
            </>
          )}
        </button>
      </form>

      {/* Output Workspace */}
      <div className="space-y-6">
        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("MANAGER")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "MANAGER"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Engineering Manager Packet
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("PEER")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "PEER"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Senior Peer / Tech Lead Packet
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("PRODUCT")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === "PRODUCT"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Product / Cross-Functional Packet
          </button>
        </div>

        {/* Selected Output Card */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-bold text-slate-100">
                {activeTab === "MANAGER" && "Former Engineering Manager Briefing Packet"}
                {activeTab === "PEER" && "Senior Peer / Tech Lead Collaboration Packet"}
                {activeTab === "PRODUCT" && "Product Manager & Cross-Functional Briefing"}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopy(
                  activeTab === "MANAGER"
                    ? managerBriefing
                    : activeTab === "PEER"
                    ? peerBriefing
                    : productBriefing,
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
                  <span>Copy Briefing</span>
                </>
              )}
            </button>
          </div>

          <div className="p-6 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
            {activeTab === "MANAGER" && managerBriefing}
            {activeTab === "PEER" && peerBriefing}
            {activeTab === "PRODUCT" && productBriefing}
          </div>
        </div>
      </div>
    </div>
  );
}
