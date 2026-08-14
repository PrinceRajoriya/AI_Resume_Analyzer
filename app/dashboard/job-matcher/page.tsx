"use client";

import React, { useState } from "react";
import {
  Target,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  Copy,
  Check,
  Plus,
  ArrowRight,
  TrendingUp,
  Briefcase,
  Layers,
} from "lucide-react";
import { analyzeResumeContent, ALL_KEYWORDS } from "@/lib/analyzer";
import confetti from "canvas-confetti";

const SAMPLE_JOB_DESCRIPTION = `Staff Full-Stack Engineer - Cloud Platform
Company: CloudScale Tech
Location: Remote / San Francisco, CA

About the Role:
We are seeking an experienced Staff Full-Stack Engineer to architect next-generation micro-frontends and scalable cloud services. You will partner with product and infrastructure teams to build resilient distributed systems.

Required Qualifications:
- 7+ years of experience with TypeScript, Next.js, React, and Node.js.
- Strong hands-on proficiency with AWS (EKS, Lambda, S3), Docker, and Kubernetes.
- Deep expertise in PostgreSQL, database indexing strategies, and Redis caching.
- Proven track record with GraphQL, REST APIs, and event-driven microservices.
- Experience leading cross-functional architectural reviews and CI/CD pipelines.`;

const DEFAULT_RESUME_TEXT = `JOHN DOE
San Francisco, CA | john.doe@email.com | github.com/johndoe

SUMMARY
Staff Full-Stack Architect with 8+ years leading engineering teams, designing resilient AWS infrastructure, Next.js web applications, and high-concurrency microservices in Go and TypeScript.

EXPERIENCE
Staff Engineer | CloudVenture (2022 - Present)
- Architected Next.js micro-frontends and asset pipelines, slashing Largest Contentful Paint (LCP) by 42% for 3M+ users.
- Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 25k+ concurrent users with 99.99% uptime.
- Spearheaded Kubernetes cluster deployments on AWS EKS, accelerating deployment cycles by 4x.
- Orchestrated migration to TypeScript eliminating 65% of production exceptions.`;

export default function JobMatcherPage() {
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTION);
  const [resumeText, setResumeText] = useState(DEFAULT_RESUME_TEXT);
  const [isMatching, setIsMatching] = useState(false);
  const [hasRun, setHasRun] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Compute live keyword match analysis
  const textLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  const jdKeywords = ALL_KEYWORDS.filter((k) => jdLower.includes(k));
  const matchedKeywords = jdKeywords.filter((k) => textLower.includes(k));
  const missingKeywords = jdKeywords.filter((k) => !textLower.includes(k));

  const matchScore =
    jdKeywords.length > 0
      ? Math.min(98, Math.max(45, Math.round((matchedKeywords.length / jdKeywords.length) * 100)))
      : 85;

  const handleRunMatch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsMatching(true);

    setTimeout(() => {
      setIsMatching(false);
      setHasRun(true);
      confetti({
        particleCount: 65,
        spread: 55,
        origin: { y: 0.55 },
      });
    }, 400);
  };

  const copySmartBullet = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <Target className="w-4 h-4 text-indigo-400" />
            <span>Target Role Keyword Matcher</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-400" />
            <span>AI Job Description Match Matrix</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Compare your resume against any target job posting to visualize matched tech competencies, isolate missing critical skills, and generate tailored insertion bullet points.
          </p>
        </div>
      </div>

      {/* Input Comparison Grid */}
      <form onSubmit={handleRunMatch} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Job Description */}
        <div className="lg:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span>Target Job Description</span>
            </span>
            <span className="text-xs text-indigo-400 font-mono">Required Keywords</span>
          </div>
          <textarea
            rows={10}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target job requirements and tech stack..."
            required
            className="w-full px-4 py-3.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-indigo-500 transition-colors resize-y"
          />
        </div>

        {/* Right: Resume Content */}
        <div className="lg:col-span-6 glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-indigo-400" />
              <span>Your Active Resume</span>
            </span>
            <span className="text-xs text-emerald-400 font-mono">Candidate Stack</span>
          </div>
          <textarea
            rows={10}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here..."
            required
            className="w-full px-4 py-3.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-indigo-500 transition-colors resize-y"
          />
        </div>

        <div className="lg:col-span-12">
          <button
            type="submit"
            disabled={isMatching}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            <span>{isMatching ? "Computing Match Matrix..." : "Calculate Job Match & Skill Heatmap"}</span>
          </button>
        </div>
      </form>

      {/* Match Results Telemetry */}
      {hasRun && (
        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
          {/* Match Score Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-indigo-950/20 text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Job Fit Match Score
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-white">
                {matchScore}%
              </div>
              <span className="text-xs text-emerald-400 font-bold inline-block">
                {matchScore >= 80 ? "★ High Screening Match" : "⚡ Moderate Fit"}
              </span>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-emerald-950/20 text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Matched Core Skills
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-emerald-400">
                {matchedKeywords.length}
              </div>
              <span className="text-xs text-slate-300 font-medium inline-block">
                Present in both documents
              </span>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-amber-500/30 bg-amber-950/20 text-center space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Missing Skill Gaps
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-amber-400">
                {missingKeywords.length}
              </div>
              <span className="text-xs text-slate-300 font-medium inline-block">
                Recommended to incorporate
              </span>
            </div>
          </div>

          {/* Keyword Matrix Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matched Keywords */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-900/50 bg-emerald-950/15 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Verified Matching Competencies ({matchedKeywords.length})</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {matchedKeywords.map((k) => (
                  <span
                    key={k}
                    className="px-3 py-1.5 bg-emerald-950/80 border border-emerald-700/60 rounded-xl text-xs sm:text-sm text-emerald-200 font-mono font-semibold"
                  >
                    ✓ {k.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Keywords */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-amber-900/50 bg-amber-950/15 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span>Missing High-Priority Keywords ({missingKeywords.length})</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Adding these keywords to your project descriptions will significantly raise your ATS ranking:
              </p>
              <div className="flex flex-wrap gap-2">
                {missingKeywords.length === 0 ? (
                  <span className="text-xs text-emerald-300 font-semibold">
                    🎉 Excellent! All required skills matched!
                  </span>
                ) : (
                  missingKeywords.map((k) => (
                    <span
                      key={k}
                      className="px-3 py-1.5 bg-amber-950/80 border border-amber-700/60 rounded-xl text-xs sm:text-sm text-amber-200 font-mono font-semibold"
                    >
                      + {k.toUpperCase()}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Smart Insertion Recommendations */}
          {missingKeywords.length > 0 && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <span>Smart Bullet Insertion Templates for Missing Skills</span>
              </h3>

              <div className="space-y-3">
                {missingKeywords.slice(0, 3).map((kw, idx) => {
                  const sampleBullet = `Orchestrated ${kw.toUpperCase()} pipelines with automated regression testing, slashing incident recovery time by 35% and enhancing system resilience.`;
                  return (
                    <div
                      key={idx}
                      className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-amber-300 font-mono uppercase">
                          Target Skill: {kw}
                        </span>
                        <p className="text-xs sm:text-sm text-indigo-200 font-mono leading-relaxed">
                          &ldquo;{sampleBullet}&rdquo;
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => copySmartBullet(sampleBullet, idx)}
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 hover:text-white transition-colors shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Bullet</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
