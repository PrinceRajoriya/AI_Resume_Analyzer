"use client";

import React, { useState } from "react";
import {
  Share2,
  Sparkles,
  Copy,
  Check,
  Award,
  TrendingUp,
  User,
  Zap,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function LinkedInOptimizerPage() {
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [currentRole, setCurrentRole] = useState("Staff Cloud & Full-Stack Architect");
  const [skills, setSkills] = useState("Next.js, TypeScript, AWS, Kubernetes, PostgreSQL, System Design, Microservices");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const headline = `${currentRole} | Ex-CloudVenture | Next.js, AWS, Kubernetes & Distributed Systems Architect | 99.99% Uptime Builder`;

  const aboutSummary = `I am a Staff Cloud & Full-Stack Architect specializing in turning complex product specifications into resilient, high-throughput systems. Over the past 8+ years, I have architected web platforms supporting 25k+ concurrent users, modernized distributed database architectures, and led cross-functional engineering teams through seamless cloud migrations.

⚡ Core Competencies:
• High-Concurrency Architecture: Next.js micro-frontends, Go microservices, and GraphQL APIs.
• Cloud Infrastructure: AWS (EKS, Lambda, S3), Docker containerization, and Terraform CI/CD pipelines.
• Data Scaling: PostgreSQL query indexing, connection pooling, and Redis caching.

I am passionate about mentoring high-performing engineering squads, improving developer velocity, and building systems that scale reliably.`;

  const elevatorPitch = `I am a Staff Cloud & Full-Stack Architect with 8+ years of experience leading engineering teams and building high-concurrency systems in TypeScript, Next.js, and AWS. In my recent work, I slashed Largest Contentful Paint by 42% for 3M+ users and scaled PostgreSQL infrastructure to support 25k+ concurrent connections with 99.99% uptime.`;

  const topSkillsToPin = [
    "System Architecture",
    "Next.js & TypeScript",
    "Amazon Web Services (AWS)",
    "Kubernetes & Docker",
    "PostgreSQL & Database Optimization",
  ];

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
      confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
    }, 400);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs font-bold">
            <Share2 className="w-4 h-4 text-blue-400" />
            <span>Profile Optimization Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <User className="w-8 h-8 text-blue-400" />
            <span>AI LinkedIn & Portfolio Optimizer</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Generate high-converting LinkedIn headlines, executive About summaries, and elevator pitches tailored to attract top tech recruiters.
          </p>
        </div>
      </div>

      {/* Inputs */}
      <form onSubmit={handleRegenerate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="linkedin-name-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Your Full Name
            </label>
            <input
              id="linkedin-name-input"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="linkedin-role-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Role & Title
            </label>
            <input
              id="linkedin-role-input"
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="linkedin-skills-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Core Skills & Tech Stack
            </label>
            <input
              id="linkedin-skills-input"
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Optimizing Profile Content...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Profile Recommendations</span>
            </>
          )}
        </button>
      </form>

      {/* Generated Content Cards */}
      <div className="space-y-6">
        {/* 1. LinkedIn Headline */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-blue-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span>Optimized LinkedIn Headline (High Search Ranking)</span>
            </h3>
            <button
              type="button"
              onClick={() => handleCopy(headline, "headline")}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-1.5"
            >
              {copiedKey === "headline" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "headline" ? "Copied!" : "Copy"}</span>
            </button>
          </div>
          <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl text-xs sm:text-sm font-mono text-slate-100 leading-relaxed select-all">
            {headline}
          </div>
        </div>

        {/* 2. Executive About Summary */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>Executive &ldquo;About&rdquo; Storytelling Summary</span>
            </h3>
            <button
              type="button"
              onClick={() => handleCopy(aboutSummary, "about")}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-1.5"
            >
              {copiedKey === "about" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "about" ? "Copied!" : "Copy"}</span>
            </button>
          </div>
          <div className="p-5 bg-slate-950/90 border border-slate-800 rounded-2xl text-xs sm:text-sm text-slate-200 font-mono leading-relaxed whitespace-pre-wrap select-all">
            {aboutSummary}
          </div>
        </div>

        {/* 3. 30-Second Elevator Pitch */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              <span>30-Second Elevator Pitch (Recruiter Calls)</span>
            </h3>
            <button
              type="button"
              onClick={() => handleCopy(elevatorPitch, "pitch")}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-1.5"
            >
              {copiedKey === "pitch" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "pitch" ? "Copied!" : "Copy"}</span>
            </button>
          </div>
          <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl text-xs sm:text-sm text-slate-200 leading-relaxed font-mono select-all">
            &ldquo;{elevatorPitch}&rdquo;
          </div>
        </div>

        {/* 4. Top Skills to Pin */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            <span>Recommended Top 5 Skills to Feature on Profile</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {topSkillsToPin.map((sk) => (
              <span
                key={sk}
                className="px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-200 font-mono font-semibold"
              >
                ★ {sk}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
