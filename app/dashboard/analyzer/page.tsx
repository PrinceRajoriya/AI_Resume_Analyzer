"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Award,
  TrendingUp,
  RefreshCw,
  Copy,
  Check,
  Zap,
  Target,
  FileCode,
  Edit3,
  Mic,
  DollarSign,
  Briefcase,
  Layers,
} from "lucide-react";
import { FileUploadZone } from "@/components/analyzer/FileUploadZone";
import { CoverLetterModal } from "@/components/analyzer/CoverLetterModal";
import { PdfExportButton } from "@/components/analyzer/PdfExportButton";
import { DetailedAnalysisResult } from "@/lib/analyzer";
import confetti from "canvas-confetti";

const SAMPLE_RESUMES = [
  {
    title: "Senior Full Stack Engineer",
    text: `JOHN DOE
San Francisco, CA | john.doe@email.com | linkedin.com/in/johndoe | github.com/johndoe

SUMMARY
Senior Full Stack Engineer with 7+ years of experience architecting high-throughput distributed systems and responsive React/Next.js web applications. Expert in TypeScript, Node.js, AWS, and modern CI/CD automation pipelines.

PROFESSIONAL EXPERIENCE
Senior Software Engineer | CloudScale Tech (2021 - Present)
- Architected Next.js micro-frontends and asset pipelines, slashing Largest Contentful Paint (LCP) by 42% for 2M+ monthly active users.
- Engineered resilient PostgreSQL indexing strategies and connection pooling, supporting 10k+ concurrent users with 99.98% uptime.
- Orchestrated cross-functional migration to TypeScript with strict type-safety, eliminating 60% of production runtime exceptions.
- Spearheaded Kubernetes cluster deployments on AWS EKS, accelerating deployment cycles by 3.5x.

Software Engineer | Apex Digital Solutions (2018 - 2021)
- Developed REST and GraphQL APIs using Node.js, Express, and Redis caching layer, handling 40M daily requests.
- Integrated Stripe billing and OAuth 2.0 multi-tenant authentication with RBAC permissions.
- Collaborated with product designers to implement reusable Tailwind CSS design systems and WCAG 2.1 AA accessibility standards.

SKILLS
Languages: TypeScript, JavaScript, Python, SQL, Go
Frontend: React, Next.js, Tailwind CSS, Redux, HTML5/CSS3
Backend: Node.js, Express, GraphQL, REST APIs, Microservices
Databases & Cloud: PostgreSQL, Redis, AWS (S3, EC2, ECS, Lambda), Docker, Kubernetes, CI/CD, Git`,
  },
  {
    title: "Staff Backend Architect",
    text: `ALEXA CHEN
New York, NY | alexa.chen@email.com | github.com/alexachen

SUMMARY
Staff Backend Architect with 10+ years specializing in high-concurrency systems, event-driven microservices, and database performance tuning. Proven track record reducing API latency and managing petabyte-scale data pipelines.

EXPERIENCE
Staff Backend Engineer | DataStream Labs (2022 - Present)
- Engineered real-time telemetry streaming ingestion using Apache Kafka and Go, processing 150k events/sec with sub-50ms p99 latency.
- Optimized distributed SQL queries in PostgreSQL and CockroachDB, reducing cloud infrastructure spend by $120,000 annually.
- Spearheaded zero-downtime database schema migration pipelines across 8 global AWS regions.

Senior Backend Engineer | FinTech Core (2019 - 2022)
- Built idempotent payment ledger services processing $450M in annual transactions with zero discrepancies.
- Implemented Docker containerization and automated CI/CD pipelines reducing release turnaround to 15 minutes.`,
  },
];

export default function AnalyzerPage() {
  const [inputMode, setInputMode] = useState<"UPLOAD" | "PASTE">("UPLOAD");
  const [resumeText, setResumeText] = useState("");
  const [resumeTitle, setResumeTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DetailedAnalysisResult | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isCoverLetterOpen, setIsCoverLetterOpen] = useState(false);

  const handleLoadSample = (sample: typeof SAMPLE_RESUMES[0]) => {
    setResumeTitle(sample.title);
    setResumeText(sample.text);
    setInputMode("PASTE");
    setError(null);
  };

  const handleFileParsed = (data: { text: string; fileName: string; wordCount: number }) => {
    setResumeText(data.text);
    setResumeTitle(data.fileName.replace(/\.[^/.]+$/, ""));
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim() || resumeText.trim().length < 20) {
      setError("Please upload a resume file or paste your resume content (at least 20 characters).");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch("/api/analyzer/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeTitle: resumeTitle || "Uploaded Resume",
          rawText: resumeText,
          targetJobDescription: jobDescription,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Analysis failed.");
        setIsAnalyzing(false);
        return;
      }

      setResult(data.data);
      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.55 },
      });
    } catch {
      setError("Network connection issue while analyzing resume.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyBullet = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>AI Resume Screening Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Resume Intelligence & ATS Scorer
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Upload your resume document to identify keyword gaps, calculate ATS parsing compatibility, and optimize bullet points with quantifiable impact.
          </p>
        </div>

        {/* Quick Sample Selector */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            Quick Demos:
          </span>
          {SAMPLE_RESUMES.map((sample) => (
            <button
              key={sample.title}
              type="button"
              onClick={() => handleLoadSample(sample)}
              className="px-4 py-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-bold text-slate-200 hover:text-white transition-all shadow-sm"
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Analysis Form & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-6 space-y-6">
          <form onSubmit={handleAnalyze} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
            {/* Input Mode Selector */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Input Format
              </span>
              <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setInputMode("UPLOAD")}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
                    inputMode === "UPLOAD"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload File</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("PASTE")}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${
                    inputMode === "PASTE"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Paste Text</span>
                </button>
              </div>
            </div>

            {/* Document Title */}
            <div>
              <label htmlFor="resume-title-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                Resume Document Title
              </label>
              <input
                id="resume-title-input"
                type="text"
                value={resumeTitle}
                onChange={(e) => setResumeTitle(e.target.value)}
                placeholder="e.g. Senior Full Stack Engineer - 2026"
                className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-xl text-slate-100 placeholder:text-slate-500 text-sm font-medium focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Upload Zone or Textarea */}
            {inputMode === "UPLOAD" ? (
              <div className="space-y-3">
                <FileUploadZone onFileParsed={handleFileParsed} disabled={isAnalyzing} />
                {resumeText && (
                  <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl text-xs font-mono text-slate-300 max-h-36 overflow-y-auto leading-relaxed">
                    <span className="text-slate-100 font-bold block mb-1">
                      ✓ Extracted Document Content:
                    </span>
                    {resumeText.slice(0, 350)}...
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="resume-content-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Resume Content
                </label>
                <textarea
                  id="resume-content-input"
                  rows={11}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your full resume text here..."
                  required
                  className="w-full px-4 py-3.5 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 placeholder:text-slate-500 text-xs sm:text-sm font-mono leading-relaxed focus:border-indigo-500 transition-colors resize-y"
                />
              </div>
            )}

            {/* Target Job Description */}
            <div>
              <label htmlFor="target-job-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center justify-between">
                <span>Target Job Description (Optional)</span>
                <span className="text-xs text-indigo-400 font-semibold">For Keyword Gap Match</span>
              </label>
              <textarea
                id="target-job-input"
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste specific job requirements (e.g. 'Looking for Staff Engineer with Kubernetes, GraphQL, and AWS...')"
                className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-xl text-slate-100 placeholder:text-slate-500 text-xs sm:text-sm font-mono focus:border-indigo-500 transition-colors resize-y"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-950/50 border border-red-800 rounded-xl text-red-200 text-xs sm:text-sm flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isAnalyzing || !resumeText.trim()}
              className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm sm:text-base rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99]"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Analyzing Resume & Benchmarking ATS...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Run AI Resume Analysis</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Analysis Results Report */}
        <div className="lg:col-span-6 space-y-6">
          {!result ? (
            <div className="glass-panel p-10 rounded-3xl border border-dashed border-slate-800 text-center flex flex-col items-center justify-center min-h-[480px] space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-200">Awaiting Resume Document</h3>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                  Upload your resume on the left or select a sample resume, then click &ldquo;Run AI Resume Analysis&rdquo; to generate comprehensive ATS scoring and bullet recommendations.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleLoadSample(SAMPLE_RESUMES[0])}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors shadow-sm"
              >
                Load Senior Full Stack Sample
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              {/* Score Dashboard Header */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-indigo-950/20 text-center space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Overall AI Score
                  </span>
                  <div className="text-4xl sm:text-5xl font-extrabold text-white">
                    {result.overallScore}
                    <span className="text-lg font-normal text-slate-400">/100</span>
                  </div>
                  <span className="text-xs text-emerald-400 font-bold inline-block">
                    ★ {result.estimatedSeniority || "Top Candidate"} Tier
                  </span>
                </div>

                <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-emerald-950/20 text-center space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    ATS Compatibility
                  </span>
                  <div className="text-4xl sm:text-5xl font-extrabold text-emerald-400">
                    {result.atsScore}%
                  </div>
                  <span className="text-xs text-slate-300 font-medium inline-block">
                    ✓ High Screening Pass
                  </span>
                </div>
              </div>

              {/* Salary & Seniority Estimation Card */}
              {result.salaryRangeEstimate && (
                <div className="glass-panel p-5 rounded-3xl border border-emerald-900/40 bg-emerald-950/15 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        Estimated Market Compensation
                      </span>
                      <p className="text-lg font-extrabold text-white">
                        {result.salaryRangeEstimate}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-900/60 border border-emerald-700/60 rounded-xl text-xs font-bold text-emerald-200">
                    {result.estimatedSeniority}
                  </span>
                </div>
              )}

              {/* Action Toolbar */}
              <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>AI Application Acceleration:</span>
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCoverLetterOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30 transition-all"
                  >
                    <FileCode className="w-4 h-4" />
                    <span>AI Cover Letter</span>
                  </button>

                  <Link
                    href="/dashboard/interview-prep"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/30 transition-all"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Interview Prep</span>
                  </Link>

                  <PdfExportButton
                    resumeTitle={resumeTitle || "Optimized Resume"}
                    resumeText={resumeText}
                    skills={result.skills}
                    atsScore={result.atsScore}
                  />
                </div>
              </div>

              {/* Multi-Dimensional Scoring Breakdown */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-400" />
                  <span>Multi-Dimensional Scoring Breakdown</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-300">Hard Tech Skills</span>
                      <span className="text-indigo-300 font-mono">{result.hardSkillsScore || 85}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${result.hardSkillsScore || 85}%` }} />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5">
                    <div className="flex justify-between font-semibold">
                      <span className="text-slate-300">Quantifiable Metrics</span>
                      <span className="text-emerald-300 font-mono">{result.quantMetricsScore || 80}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${result.quantMetricsScore || 80}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Detected Competencies */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Award className="w-4 h-4 text-indigo-400" />
                  <span>Detected Competencies & Tech Stack ({result.skills.length})</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-indigo-950/60 border border-indigo-700/50 rounded-xl text-xs sm:text-sm text-indigo-200 font-mono font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Keyword Gap Recommendations */}
              {result.missingKeywords.length > 0 && (
                <div className="glass-panel p-6 rounded-3xl border border-amber-900/50 bg-amber-950/15 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                    <Target className="w-4 h-4 text-amber-400" />
                    <span>Target Keyword Gap Match</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Integrating these keywords will maximize your ATS resume ranking:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-3 py-1.5 bg-amber-950/60 border border-amber-700/60 rounded-xl text-xs sm:text-sm text-amber-200 font-mono font-semibold"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths & Improvements Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Core Strengths</span>
                  </h5>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>Optimization Tips</span>
                  </h5>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {result.improvements.map((imp, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold">•</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* AI Bullet Point Enhancer */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Impact-Driven Bullet Point Rewriter</span>
                </h4>

                <div className="space-y-4">
                  {result.bulletSuggestions.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-slate-950/90 border border-slate-800 rounded-2xl space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 line-through truncate max-w-[320px]">
                          {item.original}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 text-emerald-400 font-bold border border-emerald-800/60 shrink-0 text-xs">
                          {item.impact}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-900">
                        <p className="text-xs sm:text-sm text-indigo-200 font-medium leading-relaxed">
                          {item.suggested}
                        </p>
                        <button
                          type="button"
                          onClick={() => copyBullet(item.suggested, idx)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl shrink-0 transition-colors"
                          title="Copy suggested bullet"
                        >
                          {copiedIndex === idx ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Cover Letter Generator Modal */}
      <CoverLetterModal
        isOpen={isCoverLetterOpen}
        onClose={() => setIsCoverLetterOpen(false)}
        resumeText={resumeText}
        defaultRole={resumeTitle || "Software Engineer"}
      />
    </div>
  );
}
