"use client";

import React, { useState } from "react";
import {
  Calendar,
  Sparkles,
  Award,
  TrendingUp,
  Copy,
  Check,
  CheckCircle2,
  Layers,
  Zap,
  RefreshCw,
  Rocket,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function OnboardingPlanPage() {
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [targetRole, setTargetRole] = useState("Staff Cloud & Full-Stack Architect");
  const [companyName, setCompanyName] = useState("CloudScale Tech");
  const [coreFocus, setCoreFocus] = useState("Distributed Systems Scalability, Next.js Performance, and AWS Infrastructure Modernization");

  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const planMarkdown = `# 30-60-90 Day Strategic Engineering Plan
**Candidate:** ${candidateName}
**Target Role:** ${targetRole}
**Organization:** ${companyName}
**Primary Focus:** ${coreFocus}

---

## 🗓️ Days 1–30: Listen, Discover & Build Context
**Objective:** Gain deep domain expertise, map out architectural dependencies, and establish trusted relationships with engineering squads and product partners.

- **System & Codebase Onboarding:**
  - Audit existing Next.js, Go/Node.js microservices, and AWS infrastructure repositories.
  - Deliver 2 quick-win bug fixes or minor feature PRs within the first 2 weeks to validate deployment pipelines and CI/CD turnaround.
- **Stakeholder Discovery:**
  - Conduct 1:1 discovery sessions with Product Managers, Staff Engineers, Security Leads, and Engineering Managers.
  - Identify top developer pain points, CI/CD flakiness, and release bottlenecks.
- **Milestone Outcome:** Present a 30-Day Synthesis Document highlighting observed architectural strengths, technical debt risks, and quick-win opportunities.

---

## 🗓️ Days 31–60: Align, Benchmark & Architect
**Objective:** Formulate targeted architectural roadmaps, instrument comprehensive observability, and align cross-functional engineering squads.

- **Deep Performance Profiling:**
  - Profile database query execution plans in PostgreSQL and identify connection pooling / indexing bottlenecks.
  - Instrument distributed tracing and Core Web Vitals telemetry using OpenTelemetry and Grafana.
- **Architecture Strategy & ADRs:**
  - Author formal Architecture Decision Records (ADRs) for microservices decoupling and caching strategies.
  - Establish automated regression benchmarks in CI/CD to prevent performance regressions.
- **Milestone Outcome:** Approved architectural blueprint for high-throughput service modernization with clear milestone deliverables.

---

## 🗓️ Days 61–90: Execute, Scale & Multiply Team Impact
**Objective:** Deliver core architectural modernization milestones, establish engineering best practices, and multiply squad velocity.

- **Production Execution:**
  - Spearhead the deployment of zero-downtime microservices and connection pooling strategies.
  - Validate system resilience through fault-injection chaos testing and automated load testing drills.
- **Engineering Enablement & Mentorship:**
  - Establish internal design review rituals, code quality guidelines, and pair programming office hours.
  - Mentor senior engineers on distributed systems architecture and system design trade-offs.
- **Milestone Outcome:** Measurable technical ROI delivered (e.g. 40%+ latency reduction, enhanced system uptime, and accelerated developer velocity).`;

  const handleCopy = () => {
    navigator.clipboard.writeText(planMarkdown);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      confetti({ particleCount: 65, spread: 60, origin: { y: 0.6 } });
    }, 350);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <Rocket className="w-4 h-4 text-emerald-400" />
            <span>Executive Day-1 Preparedness Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Calendar className="w-8 h-8 text-emerald-400" />
            <span>AI 30-60-90 Day Strategic Onboarding Plan</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Generate an executive-level 30-60-90 day strategic plan demonstrating immediate impact, architectural leadership, and squad velocity acceleration.
          </p>
        </div>
      </div>

      {/* Input Configuration */}
      <form onSubmit={handleGenerate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="plan-candidate-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Candidate Name
            </label>
            <input
              id="plan-candidate-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="plan-target-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Role &amp; Title
            </label>
            <input
              id="plan-target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="plan-company-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Organization
            </label>
            <input
              id="plan-company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="plan-core-focus" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Core Strategic Focus &amp; Technical Scope
            </label>
            <input
              id="plan-core-focus"
              type="text"
              value={coreFocus}
              onChange={(e) => setCoreFocus(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Architecting 90-Day Execution Roadmap...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Strategic 30-60-90 Day Plan</span>
            </>
          )}
        </button>
      </form>

      {/* Generated Output Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-slate-100">
              Executive 30-60-90 Day Strategic Plan
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-2"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? "Copied!" : "Copy Plan"}</span>
          </button>
        </div>

        <div className="p-6 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
          {planMarkdown}
        </div>
      </div>
    </div>
  );
}
