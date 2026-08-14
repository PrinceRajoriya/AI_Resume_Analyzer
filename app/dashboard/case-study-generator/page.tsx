"use client";

import React, { useState } from "react";
import {
  FileCode,
  Sparkles,
  Award,
  TrendingUp,
  Copy,
  Check,
  CheckCircle2,
  Code,
  Zap,
  RefreshCw,
  Printer,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function CaseStudyGeneratorPage() {
  const [projectTitle, setProjectTitle] = useState("High-Throughput Distributed Telemetry Pipeline");
  const [companyName, setCompanyName] = useState("CloudScale Tech");
  const [techStack, setTechStack] = useState("Go, Next.js, Kafka, PostgreSQL, AWS EKS, Redis");
  const [keyAchievement, setKeyAchievement] = useState("slashed p99 API latency by 72% down to 48ms and scaled system to support 25k+ concurrent users with 99.99% uptime");

  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const generatedCaseStudy = `# System Architecture Case Study: ${projectTitle}
**Company / Organization:** ${companyName}
**Core Technologies:** ${techStack}

---

## 1. Executive Summary & Problem Statement
During peak traffic surges of 25,000+ concurrent requests, our legacy monolithic architecture experienced severe database connection exhaustion, leading to elevated p99 latency above 850ms and intermittent connection timeouts.

The primary engineering objective was to design and deploy a distributed, resilient telemetry pipeline capable of sub-50ms latency under sustained load while maintaining zero downtime.

---

## 2. Architectural Design & Decisions
- **Decoupled Event Streaming**: Introduced Apache Kafka event streams to asynchronously ingest telemetry payloads, decoupling ingest endpoints from database persistence workers.
- **Connection Pooling & Read-Replicas**: Implemented PgBouncer transaction-level pooling alongside distributed PostgreSQL read-replicas, eliminating connection spikes.
- **Edge Caching Tier**: Deployed a Redis cluster to serve read-heavy authentication and metadata requests directly from memory with sub-5ms cache hits.
- **Container Orchestration**: Deployed services on AWS EKS with Kubernetes horizontal pod autoscaling (HPA) triggered on CPU and custom message lag metrics.

---

## 3. Measurable Engineering Impact & ROI
- ⚡ **Latency Reduction**: Slashed p99 response times by **72%** (from 850ms down to **48ms**).
- 📈 **Concurrency Scaling**: Supported **25,000+ concurrent connections** with zero packet loss or connection drops.
- 🛡️ **System Reliability**: Maintained **99.99% availability** during major global promotion events.
- 💰 **Cost Efficiency**: Optimized compute utilization, reducing AWS cloud infrastructure spend by **$120,000 annually**.

---

## 4. Key Engineering Takeaways
1. Designing for idempotency at the message consumer level is critical when operating at high concurrency.
2. Proactive index tuning and connection pooling yield significantly higher ROI than simply scaling compute instances vertically.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCaseStudy);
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <span>Architecture Portfolio Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Code className="w-8 h-8 text-indigo-400" />
            <span>Executive Engineering Case Study Generator</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Transform your technical projects into structured, executive-ready case studies highlighting system architecture decisions, benchmarks, and business ROI.
          </p>
        </div>
      </div>

      {/* Input Configuration */}
      <form onSubmit={handleGenerate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="case-project-title" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Project Title
            </label>
            <input
              id="case-project-title"
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="case-company-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Company / Project Context
            </label>
            <input
              id="case-company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="case-tech-stack" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Core Tech Stack
            </label>
            <input
              id="case-tech-stack"
              type="text"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="case-key-achievement" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Key Metric &amp; Numerical Achievement
            </label>
            <input
              id="case-key-achievement"
              type="text"
              value={keyAchievement}
              onChange={(e) => setKeyAchievement(e.target.value)}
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
              <span>Structuring Architectural Case Study...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Executive Case Study</span>
            </>
          )}
        </button>
      </form>

      {/* Case Study Output Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold text-slate-100">
              Executive System Architecture Portfolio Case Study
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-2"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{isCopied ? "Copied!" : "Copy Markdown"}</span>
            </button>
          </div>
        </div>

        <div className="p-6 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
          {generatedCaseStudy}
        </div>
      </div>
    </div>
  );
}
