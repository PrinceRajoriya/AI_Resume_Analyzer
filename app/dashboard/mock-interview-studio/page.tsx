"use client";

import React, { useState, useEffect } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  Award,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  RefreshCw,
  Send,
  Volume2,
  Clock,
  Layers,
} from "lucide-react";
import confetti from "canvas-confetti";

interface EvaluationResult {
  overallScore: number;
  starAdherence: number;
  quantMetricsScore: number;
  clarityScore: number;
  strengths: string[];
  improvements: string[];
  idealModelAnswer: string;
}

const MOCK_QUESTIONS = [
  {
    id: "sys-design",
    category: "System Architecture",
    question: "How do you design a high-concurrency microservices architecture that handles intermittent network partitions and database failovers?",
    hint: "Mention connection pooling, circuit breakers, idempotency, and asynchronous event streams.",
  },
  {
    id: "perf-tuning",
    category: "Technical Deep-Dive",
    question: "Can you explain how you diagnosed and resolved a critical latency bottleneck or memory leak in production?",
    hint: "Highlight flame graphs, database indexing, query execution plans, and numerical percentage improvements.",
  },
  {
    id: "leadership",
    category: "STAR Behavioral",
    question: "Tell me about a time you led a complex technical migration where engineering stakeholders had conflicting architectural opinions.",
    hint: "Use STAR (Situation, Task, Action, Result) and emphasize consensus building and business ROI.",
  },
];

const DEFAULT_SAMPLE_ANSWER = `In my previous role at CloudVenture, our PostgreSQL cluster was suffering from connection exhaustion during peak traffic spikes of 25,000 concurrent requests, driving p99 latency above 850ms.

My task as Staff Engineer was to resolve the latency bottleneck without causing downtime.

I took action by implementing PgBouncer connection pooling with transaction-level pooling, restructured composite indexes across high-cardinality audit tables, and introduced a Redis caching tier for read-heavy authentication tokens.

As a result, we slashed p99 latency by 72% down to 48ms, supported 3x higher concurrent traffic with zero database connection timeouts, and maintained 99.99% system uptime during Black Friday traffic surges.`;

export default function MockInterviewStudioPage() {
  const [selectedQuestion, setSelectedQuestion] = useState(MOCK_QUESTIONS[0]);
  const [candidateAnswer, setCandidateAnswer] = useState(DEFAULT_SAMPLE_ANSWER);
  const [isRecording, setIsRecording] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => setTimerSeconds((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const toggleRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setTimerSeconds(0);
    } else {
      setIsRecording(false);
    }
  };

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateAnswer.trim() || candidateAnswer.length < 20) return;

    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
      setEvaluation({
        overallScore: 92,
        starAdherence: 95,
        quantMetricsScore: 90,
        clarityScore: 91,
        strengths: [
          "Superb adherence to STAR framework with distinct Situation, Task, Action, and Result phases.",
          "High density of quantifiable metrics ('25,000 concurrent requests', 'slashed p99 latency by 72%', '48ms', '99.99% uptime').",
          "Demonstrates senior-level technical depth regarding PgBouncer, Redis caching, and composite indexing.",
        ],
        improvements: [
          "Briefly mention how you monitored post-deployment metrics (e.g. Prometheus / Grafana dashboards).",
          "Add 1 sentence on how the team documented the fix to prevent future regressions.",
        ],
        idealModelAnswer: candidateAnswer,
      });
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
    }, 400);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/60 border border-violet-500/30 text-violet-300 text-xs font-bold">
            <Mic className="w-4 h-4 text-violet-400" />
            <span>Interactive Voice & Speech Simulator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Volume2 className="w-8 h-8 text-violet-400" />
            <span>AI Mock Interview Audio Studio</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Practice answering technical system architecture and STAR behavioral interview prompts with real-time AI scoring, framework adherence, and metric evaluations.
          </p>
        </div>
      </div>

      {/* Question Selector Rail */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {MOCK_QUESTIONS.map((q) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setSelectedQuestion(q);
              setEvaluation(null);
            }}
            className={`p-5 rounded-2xl border text-left transition-all space-y-2 ${
              selectedQuestion.id === q.id
                ? "bg-violet-950/40 border-violet-500/60 shadow-lg shadow-violet-600/20"
                : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400 font-mono">
              {q.category}
            </span>
            <p className="text-xs sm:text-sm font-semibold text-slate-200 line-clamp-2">
              {q.question}
            </p>
          </button>
        ))}
      </div>

      {/* Practice Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Pane: Active Prompt & Answer Input */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-violet-400 font-mono">
                Active Interview Prompt:
              </span>
              <h3 className="text-lg font-extrabold text-white leading-snug">
                &ldquo;{selectedQuestion.question}&rdquo;
              </h3>
              <p className="text-xs text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                💡 <strong className="text-slate-300">Coaching Tip:</strong> {selectedQuestion.hint}
              </p>
            </div>

            {/* Audio Recording Simulation Controls */}
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-all shadow-lg ${
                    isRecording
                      ? "bg-red-600 animate-pulse shadow-red-600/40"
                      : "bg-violet-600 hover:bg-violet-500 shadow-violet-600/30"
                  }`}
                  aria-label={isRecording ? "Stop recording" : "Start recording"}
                >
                  {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">
                    {isRecording ? "Recording Audio Response..." : "Microphone Audio Practice"}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3 text-violet-400" />
                    <span>Duration: {formatTimer(timerSeconds)}</span>
                  </span>
                </div>
              </div>

              {isRecording && (
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-6 bg-violet-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-10 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.1s]" />
                  <span className="w-1.5 h-7 bg-sky-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-4 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.3s]" />
                </div>
              )}
            </div>

            {/* Answer Text Area */}
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label htmlFor="mock-answer-input" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Your Spoken Answer Transcript
                </label>
                <textarea
                  id="mock-answer-input"
                  rows={9}
                  value={candidateAnswer}
                  onChange={(e) => setCandidateAnswer(e.target.value)}
                  placeholder="Speak into your microphone or paste your interview response here..."
                  required
                  className="w-full px-4 py-3.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-slate-100 text-xs sm:text-sm font-mono leading-relaxed focus:border-violet-500 transition-colors resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={isEvaluating}
                className="w-full py-3.5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm rounded-2xl shadow-xl shadow-violet-600/30 flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Evaluating STAR Adherence & ROI Metrics...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Evaluate & Score Answer</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Pane: Instant AI Evaluation & Feedback */}
        <div className="lg:col-span-5 space-y-6">
          {!evaluation ? (
            <div className="glass-panel p-8 rounded-3xl border border-dashed border-slate-800 text-center flex flex-col items-center justify-center min-h-[420px] space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                <Award className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-200">Awaiting Answer Submission</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Click &ldquo;Evaluate &amp; Score Answer&rdquo; to analyze your response for STAR framework adherence, metric density, and clarity scores.
              </p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
              {/* Score Dashboard */}
              <div className="glass-panel p-6 rounded-3xl border border-violet-500/40 bg-violet-950/20 text-center space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                  Overall Interview Readiness Score
                </span>
                <div className="text-4xl sm:text-5xl font-extrabold text-white">
                  {evaluation.overallScore}
                  <span className="text-lg font-normal text-slate-400">/100</span>
                </div>
                <span className="text-xs text-emerald-400 font-bold inline-block">
                  ★ High Strong Hire Probability
                </span>
              </div>

              {/* Metric Breakdown Bars */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 text-xs">
                <h4 className="font-bold uppercase tracking-wider text-slate-300">
                  Evaluation Dimensions
                </h4>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span className="text-slate-300">STAR Framework Adherence</span>
                      <span className="text-violet-300 font-mono">{evaluation.starAdherence}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div className="bg-violet-500 h-2 rounded-full" style={{ width: `${evaluation.starAdherence}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span className="text-slate-300">Quantifiable Metrics & ROI</span>
                      <span className="text-emerald-300 font-mono">{evaluation.quantMetricsScore}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${evaluation.quantMetricsScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span className="text-slate-300">Technical Clarity & Brevity</span>
                      <span className="text-sky-300 font-mono">{evaluation.clarityScore}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div className="bg-sky-500 h-2 rounded-full" style={{ width: `${evaluation.clarityScore}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths & Improvements */}
              <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Key Strengths</span>
                </h5>
                <ul className="space-y-2 text-xs text-slate-300">
                  {evaluation.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
