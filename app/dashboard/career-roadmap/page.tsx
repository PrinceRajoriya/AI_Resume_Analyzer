"use client";

import React, { useState } from "react";
import {
  Compass,
  Sparkles,
  TrendingUp,
  Award,
  CheckCircle2,
  BookOpen,
  Code,
  Layers,
  ArrowRight,
  RefreshCw,
  Rocket,
  Zap,
} from "lucide-react";
import confetti from "canvas-confetti";

interface RoadmapPhase {
  phase: string;
  timeframe: string;
  focusArea: string;
  milestones: string[];
  recommendedProjects: string[];
}

const DEFAULT_ROADMAP: RoadmapPhase[] = [
  {
    phase: "Phase 1: Foundation & Distributed Systems Depth",
    timeframe: "Month 1 - 2",
    focusArea: "High-Concurrency Backend & Cloud Infrastructure",
    milestones: [
      "Master Event-Driven Microservices using Kafka / RabbitMQ and Go/Node.js.",
      "Implement advanced database indexing, replication, and connection pooling in PostgreSQL.",
      "Design zero-downtime Blue/Green CI/CD deployment pipelines on AWS EKS with Terraform.",
    ],
    recommendedProjects: [
      "Build a real-time distributed telemetry ingestion pipeline capable of 50k events/sec with sub-50ms p99 latency.",
      "Architect a multi-tenant OAuth 2.0 / RBAC authorization microservice with Redis token caching.",
    ],
  },
  {
    phase: "Phase 2: Scale, Observability & Performance Optimization",
    timeframe: "Month 3 - 4",
    focusArea: "System Architecture & Production Resilience",
    milestones: [
      "Implement OpenTelemetry distributed tracing, Prometheus metrics, and Grafana alerting dashboards.",
      "Optimize frontend Core Web Vitals (Largest Contentful Paint, INP) in Next.js using React Server Components.",
      "Conduct fault-injection chaos engineering drills to validate circuit breaking and automatic failovers.",
    ],
    recommendedProjects: [
      "Create an automated performance benchmarking harness that stress-tests API throughput and memory consumption.",
      "Develop an edge-cached GraphQL gateway with dynamic query batching and rate limiting.",
    ],
  },
  {
    phase: "Phase 3: Technical Leadership & Cross-Functional Impact",
    timeframe: "Month 5 - 6",
    focusArea: "Staff-Level Architectural Influence & Executive Alignment",
    milestones: [
      "Author comprehensive Architecture Decision Records (ADRs) that align engineering squads and product leadership.",
      "Mentor senior engineers on system design trade-offs, code maintainability, and testing standards.",
      "Drive strategic cloud infrastructure cost optimizations, reducing AWS/cloud spend by 20%+.",
    ],
    recommendedProjects: [
      "Publish an internal engineering playbook on resilient microservices and secure multi-cloud architectures.",
      "Lead a high-visibility architectural modernization initiative across legacy codebase components.",
    ],
  },
];

export default function CareerRoadmapPage() {
  const [currentRole, setCurrentRole] = useState("Senior Full-Stack Engineer");
  const [targetRole, setTargetRole] = useState("Staff Cloud Architect / Principal Engineer");
  const [timeHorizon, setTimeHorizon] = useState("6 Months");
  const [roadmap, setRoadmap] = useState<RoadmapPhase[]>(DEFAULT_ROADMAP);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateRoadmap = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    setTimeout(() => {
      setIsGenerating(false);
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    }, 400);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <Rocket className="w-4 h-4 text-emerald-400" />
            <span>AI Career Progression Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Compass className="w-8 h-8 text-emerald-400" />
            <span>Career Upskilling & Growth Roadmap</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Generate a personalized, milestone-driven technical roadmap to transition from your current position to high-leverage Staff, Principal, or Engineering Leadership roles.
          </p>
        </div>
      </div>

      {/* Target Role Inputs */}
      <form onSubmit={handleGenerateRoadmap} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="roadmap-current-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Current Role Level
            </label>
            <input
              id="roadmap-current-role"
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="roadmap-target-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Promotion Position
            </label>
            <input
              id="roadmap-target-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="roadmap-time-horizon" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Time Horizon
            </label>
            <select
              id="roadmap-time-horizon"
              value={timeHorizon}
              onChange={(e) => setTimeHorizon(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            >
              <option>3 Months (Accelerated)</option>
              <option>6 Months (Standard)</option>
              <option>12 Months (Comprehensive)</option>
            </select>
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
              <span>Generating Strategic Milestones...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Strategic Upskilling Roadmap</span>
            </>
          )}
        </button>
      </form>

      {/* Roadmap Timeline Display */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>Strategic Timeline: {currentRole} → {targetRole}</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono font-semibold">{timeHorizon} Plan</span>
        </div>

        <div className="space-y-6">
          {roadmap.map((phase, idx) => (
            <div
              key={idx}
              className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 hover:border-emerald-500/40 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
                      {idx + 1}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      {phase.phase}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1 pl-9.5">
                    Focus: <strong className="text-slate-200">{phase.focusArea}</strong>
                  </p>
                </div>

                <span className="px-3.5 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 font-mono text-xs font-bold self-start sm:self-auto">
                  ⏱ {phase.timeframe}
                </span>
              </div>

              {/* Milestones & Recommended Projects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Milestones */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Key Technical Milestones</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                    {phase.milestones.map((m, mIdx) => (
                      <li key={mIdx} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-emerald-400 font-bold mt-0.5">•</span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommended Portfolio Projects */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
                    <Code className="w-4 h-4 text-indigo-400" />
                    <span>High-Leverage Portfolio Projects</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                    {phase.recommendedProjects.map((p, pIdx) => (
                      <li key={pIdx} className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-start gap-2 leading-relaxed">
                        <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
