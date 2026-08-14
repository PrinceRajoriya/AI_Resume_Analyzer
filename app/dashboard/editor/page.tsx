"use client";

import React, { useState, useMemo } from "react";
import {
  Edit3,
  Sparkles,
  Zap,
  Award,
  CheckCircle2,
  Copy,
  Check,
  Plus,
  FileDown,
  RefreshCw,
  Clock,
  Layers,
} from "lucide-react";
import { analyzeResumeContent, ACTION_VERBS } from "@/lib/analyzer";
import { PdfExportButton } from "@/components/analyzer/PdfExportButton";
import confetti from "canvas-confetti";

const DEFAULT_EDITOR_TEXT = `JOHN DOE
San Francisco, CA | john.doe@email.com | github.com/johndoe

SUMMARY
Staff Full-Stack Architect with 8+ years leading engineering teams, designing resilient AWS infrastructure, Next.js web applications, and high-concurrency microservices in Go and TypeScript.

PROFESSIONAL EXPERIENCE
Staff Software Engineer | CloudVenture (2022 - Present)
- Architected Next.js micro-frontends and asset pipelines, slashing Largest Contentful Paint (LCP) by 42% for 3M+ users.
- Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 25k+ concurrent users with 99.99% uptime.
- Spearheaded Kubernetes cluster deployments on AWS EKS, accelerating deployment cycles by 4x.
- Orchestrated migration to TypeScript eliminating 65% of production exceptions.

Senior Backend Engineer | DataCore Labs (2018 - 2022)
- Developed REST and GraphQL APIs using Node.js, Express, and Redis caching layer handling 50M daily requests.
- Integrated OAuth 2.0 multi-tenant authentication with RBAC permissions.`;

export default function LiveEditorPage() {
  const [resumeText, setResumeText] = useState(DEFAULT_EDITOR_TEXT);
  const [jobDescription, setJobDescription] = useState("Looking for a Staff Engineer with Next.js, TypeScript, AWS, Kubernetes, PostgreSQL, and GraphQL.");
  const [resumeTitle, setResumeTitle] = useState("Staff Architect Resume - Live");
  const [isCopied, setIsCopied] = useState(false);

  // Live real-time analysis calculation on every keystroke
  const analysis = useMemo(() => {
    return analyzeResumeContent(resumeText, jobDescription);
  }, [resumeText, jobDescription]);

  const handleInsertVerb = (verb: string) => {
    setResumeText((prev) => `${prev}\n- ${verb} `);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resumeText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-6 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Live Interactive Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Edit3 className="w-8 h-8 text-indigo-400" />
            <span>Live ATS Resume Builder</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Edit your resume text in real-time and observe instant ATS score recalibration, keyword coverage density, and readability metrics.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-2"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{isCopied ? "Copied!" : "Copy Text"}</span>
          </button>

          <PdfExportButton
            resumeTitle={resumeTitle}
            resumeText={resumeText}
            skills={analysis.skills}
            atsScore={analysis.atsScore}
          />
        </div>
      </div>

      {/* Action Verbs Quick-Insert Rail */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-2 overflow-x-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-2 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          <span>Quick Action Verbs:</span>
        </span>
        {ACTION_VERBS.slice(0, 8).map((verb) => (
          <button
            key={verb}
            type="button"
            onClick={() => handleInsertVerb(verb)}
            className="px-3 py-1 bg-slate-900 hover:bg-indigo-900/40 hover:border-indigo-700 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300 hover:text-indigo-200 transition-all shrink-0 flex items-center gap-1"
          >
            <Plus className="w-3 h-3 text-indigo-400" />
            <span>{verb}</span>
          </button>
        ))}
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Pane: Live Text Editor */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Live Document Editor
              </span>
              <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                <span>{analysis.wordCount} words</span>
                <span>•</span>
                <span>~{analysis.readingTimeMinutes} min read</span>
              </div>
            </div>

            <textarea
              rows={18}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Type or modify your resume..."
              className="w-full px-4 py-3.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-indigo-500 transition-colors resize-y"
            />
          </div>
        </div>

        {/* Right Pane: Real-Time Scoring Telemetry */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Score Meters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-indigo-950/20 text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Live ATS Score
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-white">
                {analysis.atsScore}%
              </div>
              <span className="text-xs text-emerald-400 font-bold inline-block">
                ✓ Recalculating Live
              </span>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-emerald-950/20 text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Market Value
              </span>
              <div className="text-base sm:text-lg font-extrabold text-emerald-300 pt-2">
                {analysis.salaryRangeEstimate}
              </div>
              <span className="text-xs text-slate-400 font-medium inline-block">
                {analysis.estimatedSeniority} Tier
              </span>
            </div>
          </div>

          {/* Dimension Breakdown Meters */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              <span>Multi-Dimensional ATS Breakdown</span>
            </h4>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Hard Skills & Tech Stack</span>
                  <span className="text-indigo-300 font-mono">{analysis.hardSkillsScore}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${analysis.hardSkillsScore}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Quantifiable Metrics & ROI</span>
                  <span className="text-emerald-300 font-mono">{analysis.quantMetricsScore}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${analysis.quantMetricsScore}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-300">Structure & Formatting</span>
                  <span className="text-sky-300 font-mono">{analysis.formattingScore}%</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-sky-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${analysis.formattingScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Detected Keywords */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Active Keywords ({analysis.skills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {analysis.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 bg-indigo-950/60 border border-indigo-700/50 rounded-lg text-xs text-indigo-200 font-mono"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
