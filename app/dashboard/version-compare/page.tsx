"use client";

import React, { useState, useMemo } from "react";
import {
  GitCompare,
  Sparkles,
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Layers,
  Zap,
} from "lucide-react";
import { analyzeResumeContent } from "@/lib/analyzer";

const VERSION_A_TEXT = `JOHN DOE
San Francisco, CA | john.doe@email.com

SUMMARY
Software Engineer with experience working on web applications and backend systems using JavaScript, React, and Node.js.

EXPERIENCE
Software Engineer | CloudScale Tech (2022 - Present)
- Worked on improving web application loading speed.
- Maintained database tables and resolved backend bugs in PostgreSQL.
- Participated in sprint meetings and helped deploy software to AWS.`;

const VERSION_B_TEXT = `JOHN DOE
San Francisco, CA | john.doe@email.com | github.com/johndoe

SUMMARY
Staff Full-Stack Architect with 8+ years leading engineering teams, designing resilient AWS infrastructure, Next.js web applications, and high-concurrency microservices in Go and TypeScript.

EXPERIENCE
Staff Engineer | CloudVenture (2022 - Present)
- Architected Next.js micro-frontends and asset pipelines, slashing Largest Contentful Paint (LCP) by 42% for 3M+ users.
- Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 25k+ concurrent users with 99.99% uptime.
- Spearheaded Kubernetes cluster deployments on AWS EKS, accelerating deployment cycles by 4x.
- Orchestrated migration to TypeScript eliminating 65% of production exceptions.`;

export default function VersionComparePage() {
  const [versionA, setVersionA] = useState(VERSION_A_TEXT);
  const [versionB, setVersionB] = useState(VERSION_B_TEXT);

  const analysisA = useMemo(() => analyzeResumeContent(versionA), [versionA]);
  const analysisB = useMemo(() => analyzeResumeContent(versionB), [versionB]);

  const scoreDiff = analysisB.atsScore - analysisA.atsScore;
  const overallDiff = analysisB.overallScore - analysisA.overallScore;

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/60 border border-violet-500/30 text-violet-300 text-xs font-bold">
            <GitCompare className="w-4 h-4 text-violet-400" />
            <span>A/B Resume Optimization Matrix</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Layers className="w-8 h-8 text-violet-400" />
            <span>Resume Version Comparison & A/B Scoring</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Compare two versions of your resume side-by-side to observe real-time score differentials, quantifiable metric density, and ATS pass rates.
          </p>
        </div>
      </div>

      {/* Comparison Delta Highlights Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-violet-500/40 bg-violet-950/20 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Overall AI Score Delta
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-white">
            {overallDiff >= 0 ? `+${overallDiff}` : overallDiff} pts
          </div>
          <span className="text-xs text-emerald-400 font-semibold inline-block">
            {overallDiff >= 0 ? "★ Version B Outperforms" : "Version A Higher"}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            ATS Parsing Compatibility
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
            {scoreDiff >= 0 ? `+${scoreDiff}%` : `${scoreDiff}%`}
          </div>
          <span className="text-xs text-slate-300 font-medium inline-block">
            {analysisB.atsScore}% vs {analysisA.atsScore}%
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Tech Skills Discovered
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-indigo-400">
            {analysisB.skills.length} vs {analysisA.skills.length}
          </div>
          <span className="text-xs text-indigo-300 font-medium inline-block">
            +{analysisB.skills.length - analysisA.skills.length} additional competencies
          </span>
        </div>
      </div>

      {/* Side-by-Side Editor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Version A */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              <span>Version A (Original)</span>
            </span>
            <span className="text-xs font-bold text-slate-300 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
              ATS Score: {analysisA.atsScore}%
            </span>
          </div>

          <textarea
            rows={14}
            value={versionA}
            onChange={(e) => setVersionA(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-slate-500 transition-colors resize-y"
          />

          <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Seniority Tier:</span>
              <span className="font-bold text-slate-200">{analysisA.estimatedSeniority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Market Range:</span>
              <span className="font-bold text-emerald-300">{analysisA.salaryRangeEstimate}</span>
            </div>
          </div>
        </div>

        {/* Version B */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/30 bg-indigo-950/10 space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse" />
              <span>Version B (Optimized)</span>
            </span>
            <span className="text-xs font-bold text-indigo-200 bg-indigo-950 px-3 py-1 rounded-full border border-indigo-700/50">
              ATS Score: {analysisB.atsScore}%
            </span>
          </div>

          <textarea
            rows={14}
            value={versionB}
            onChange={(e) => setVersionB(e.target.value)}
            className="w-full px-4 py-3 bg-slate-950/80 border border-indigo-500/40 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-indigo-400 transition-colors resize-y"
          />

          <div className="p-4 bg-slate-950/90 border border-indigo-500/30 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Seniority Tier:</span>
              <span className="font-bold text-indigo-300">{analysisB.estimatedSeniority}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Market Range:</span>
              <span className="font-bold text-emerald-400 font-bold">{analysisB.salaryRangeEstimate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
