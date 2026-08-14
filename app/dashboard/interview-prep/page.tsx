"use client";

import React, { useState } from "react";
import {
  Mic,
  Sparkles,
  HelpCircle,
  Award,
  CheckCircle2,
  Brain,
  Lightbulb,
  Copy,
  Check,
  RefreshCw,
  MessageSquare,
  Flame,
} from "lucide-react";
import confetti from "canvas-confetti";

interface QuestionItem {
  category: string;
  question: string;
  context: string;
  talkingPoints: string[];
  sampleAnswerSnippet: string;
}

const DEFAULT_QUESTIONS: QuestionItem[] = [
  {
    category: "System Architecture",
    question: "How would you design a low-latency, distributed telemetry streaming pipeline handling 100k+ events/sec?",
    context: "Tests your understanding of message queues (Kafka/Redis), partitioning, horizontal autoscaling, and backpressure.",
    talkingPoints: [
      "Explain decoupling ingestion from processing using distributed stream buffers like Apache Kafka.",
      "Discuss database partitioning, indexing strategies, and read-replica offloading in PostgreSQL.",
      "Detail caching layers (Redis) and zero-downtime rolling deployments.",
    ],
    sampleAnswerSnippet:
      "In my past work architecting high-throughput pipelines, I implemented an event-driven model using Kafka partitioned by tenant ID, coupled with Go consumers that batch-inserted into PostgreSQL. This reduced p99 query latency to under 45ms while sustaining 99.99% availability.",
  },
  {
    category: "Technical Deep-Dive",
    question: "What strategies do you use to optimize Largest Contentful Paint (LCP) and Core Web Vitals in modern Next.js applications?",
    context: "Evaluates modern frontend performance, asset loading priorities, code-splitting, and server-side rendering trade-offs.",
    talkingPoints: [
      "Prioritizing critical hero resources with fetchpriority='high' and modern AVIF/WebP image formats.",
      "Adopting Server Components (RSC) to reduce clientside JavaScript bundle sizes.",
      "Eliminating render-blocking CSS and implementing edge CDN caching.",
    ],
    sampleAnswerSnippet:
      "I modernized our web pipelines by migrating heavy client modules into React Server Components and dynamically pre-caching critical assets on Edge CDN nodes, successfully slashing LCP by 42% for 2M+ monthly users.",
  },
  {
    category: "Behavioral & Leadership",
    question: "Tell me about a time you resolved a major technical disagreement with cross-functional stakeholders.",
    context: "Evaluates technical persuasion, objective data-driven decision making, and leadership under pressure.",
    talkingPoints: [
      "Utilize the STAR framework (Situation, Task, Action, Result).",
      "Focus on empirical benchmarking and prototype metrics rather than subjective opinion.",
      "Highlight clear stakeholder alignment and team empathy.",
    ],
    sampleAnswerSnippet:
      "When deciding between GraphQL and REST for our next-generation API, I led a 2-week spike benchmarking payload compression and latency. By demonstrating 35% reduced payload overhead with GraphQL, I gained unanimous buy-in across engineering and mobile teams.",
  },
  {
    category: "Resilience & Outage Response",
    question: "When a production service suffers intermittent 504 gateway timeouts under peak load, what is your root-cause diagnosis protocol?",
    context: "Tests telemetry observability, distributed tracing, database connection pool exhaustion, and incident triage.",
    talkingPoints: [
      "Step 1: Check APM traces, error rates, and CPU/memory/database connection pool metrics.",
      "Step 2: Isolate downstream slow dependencies or unindexed database queries.",
      "Step 3: Mitigate via circuit breakers or read replicas, followed by a formal post-mortem with automated regression guards.",
    ],
    sampleAnswerSnippet:
      "I immediately inspect APM distributed traces to isolate whether the bottleneck is database connection pool starvation or downstream third-party timeouts. Once mitigated via circuit breaking, we conduct a blameless post-mortem to deploy preventative automated tests.",
  },
];

export default function InterviewPrepPage() {
  const [role, setRole] = useState("Senior Full-Stack Cloud Engineer");
  const [techStack, setTechStack] = useState("TypeScript, React, Next.js, Node.js, AWS, PostgreSQL, Docker");
  const [questions, setQuestions] = useState<QuestionItem[]>(DEFAULT_QUESTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerateQuestions = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    setTimeout(() => {
      // Dynamic questions tuned to role and stack
      const updated: QuestionItem[] = [
        {
          category: "System Architecture",
          question: `Can you walk through your end-to-end architectural design for a resilient enterprise system built with ${techStack.split(",")[0] || "Next.js"} and ${techStack.split(",")[1] || "PostgreSQL"}?`,
          context: `Tests deep architectural competence in ${role}.`,
          talkingPoints: [
            "Explain microservices vs modular monolith boundaries.",
            "Describe connection pooling, caching strategies, and database indexing.",
            "Detail CI/CD pipeline automation and infrastructure-as-code.",
          ],
          sampleAnswerSnippet: `When designing systems with ${techStack.split(",")[0] || "TypeScript"}, I enforce end-to-end type safety from database schemas to client APIs, ensuring high velocity with zero runtime type errors.`,
        },
        ...DEFAULT_QUESTIONS.slice(1),
      ];

      setQuestions(updated);
      setIsGenerating(false);
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.6 },
      });
    }, 600);
  };

  const copyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/60 border border-violet-500/30 text-violet-300 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>AI Interview Simulator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Mic className="w-8 h-8 text-violet-400" />
            <span>Targeted Interview Preparation</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Generate custom technical deep-dive and STAR-framework behavioral interview questions matched to your resume stack and target company requirements.
          </p>
        </div>
      </div>

      {/* Target Role & Tech Stack Config */}
      <form onSubmit={handleGenerateQuestions} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="interview-target-role" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Position Title
            </label>
            <input
              id="interview-target-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Senior Full Stack Engineer"
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-violet-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="interview-tech-stack" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Key Technologies & Stack
            </label>
            <input
              id="interview-tech-stack"
              type="text"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="e.g. Next.js, TypeScript, AWS, PostgreSQL, Docker"
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-violet-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-violet-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Generating Targeted Mock Questions...</span>
            </>
          ) : (
            <>
              <Brain className="w-4 h-4" />
              <span>Generate Mock Interview Questions</span>
            </>
          )}
        </button>
      </form>

      {/* Questions Interactive Workspace */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            <span>Generated Interview Questions ({questions.length})</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">STAR Framework Guided</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {questions.map((q, idx) => (
            <div
              key={idx}
              className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5 hover:border-violet-500/40 transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 bg-violet-950/60 border border-violet-800/60 rounded-full text-xs font-bold text-violet-300">
                    {q.category}
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-semibold">Q{idx + 1}</span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {q.question}
                </h3>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed italic">
                  💡 Context: {q.context}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                    Key Talking Points:
                  </span>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                    {q.talkingPoints.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold text-slate-300">Sample High-Scoring Response:</span>
                  <button
                    type="button"
                    onClick={() => copyText(q.sampleAnswerSnippet, idx)}
                    className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Answer</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3.5 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-300 leading-relaxed">
                  &ldquo;{q.sampleAnswerSnippet}&rdquo;
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
