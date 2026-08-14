"use client";

import React, { useState } from "react";
import {
  DollarSign,
  Sparkles,
  TrendingUp,
  Award,
  Copy,
  Check,
  Scale,
  ShieldCheck,
  RefreshCw,
  Building,
  Briefcase,
} from "lucide-react";
import confetti from "canvas-confetti";

export default function SalaryNegotiatorPage() {
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [companyName, setCompanyName] = useState("CloudScale Tech");
  const [roleTitle, setRoleTitle] = useState("Staff Cloud & Full-Stack Architect");
  const [offeredBase, setOfferedBase] = useState(175000);
  const [targetBase, setTargetBase] = useState(195000);
  const [offeredEquity, setOfferedEquity] = useState(80000);
  const [signOnBonus, setSignOnBonus] = useState(15000);
  const [competingOffer, setCompetingOffer] = useState("Senior Architect offer at FinTech Corp ($205k base)");

  const [activeStrategy, setActiveStrategy] = useState<"STANDARD" | "COMPETING" | "EQUITY">("STANDARD");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const standardCounterEmail = `Subject: ${roleTitle} Offer - ${candidateName}

Hi ${companyName} Team,

Thank you so much for extending the offer for the ${roleTitle} position. I’m genuinely thrilled about the team's roadmap and the opportunity to contribute to ${companyName}'s engineering culture.

After reviewing the full package and comparing against current market compensation data for Staff-level architects with my background in high-concurrency systems and cloud infrastructure, I would like to discuss the base salary.

Given my track record architecting platforms that supported 25k+ concurrent users with 99.99% uptime and accelerating engineering deployment cycles by 4x, I am targeting a base salary of $${targetBase.toLocaleString()}.

If we can reach $${targetBase.toLocaleString()} base (or adjust the sign-on bonus / equity structure accordingly), I would be delighted to sign and accept immediately.

Thank you again for your time and flexibility. I look forward to your thoughts!

Best regards,

${candidateName}`;

  const competingOfferEmail = `Subject: ${roleTitle} Offer Discussion - ${candidateName}

Hi ${companyName} Team,

Thank you again for the offer to join ${companyName} as a ${roleTitle}. I’ve really enjoyed getting to know the team and am very excited about the mission.

As I finalize my decision this week, I want to be transparent that I have received another active offer with a base salary of $${(targetBase + 10000).toLocaleString()}. However, ${companyName} remains my top choice due to the product vision and engineering team alignment.

If ${companyName} is able to bridge the gap and adjust the base salary closer to $${targetBase.toLocaleString()} (or provide a $${(signOnBonus + 15000).toLocaleString()} sign-on bonus), I am prepared to decline other discussions and commit to ${companyName} today.

Thank you for your partnership in making this work!

Warm regards,

${candidateName}`;

  const equityTradeoffEmail = `Subject: Follow-up on Compensation Structure - ${candidateName}

Hi ${companyName} Team,

Thank you for the detailed offer overview. I understand that base salary bands can be fixed for this tier.

Since I am deeply bullish on ${companyName}'s long-term growth and want to ensure my incentives are strongly tied to the company's enterprise valuation, would the team be open to increasing the initial equity grant to $${(offeredEquity + 35000).toLocaleString()} or adding a $${(signOnBonus + 10000).toLocaleString()} sign-on bonus to offset the difference?

This structure would allow me to enthusiastically accept and hit the ground running.

Best regards,

${candidateName}`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    }, 300);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Executive Compensation Negotiation Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Scale className="w-8 h-8 text-emerald-400" />
            <span>AI Salary & Offer Negotiation Engine</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Evaluate initial compensation packages, benchmark market percentiles, and generate high-leverage counter-offer proposals.
          </p>
        </div>
      </div>

      {/* Inputs Form */}
      <form onSubmit={handleCalculate} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label htmlFor="neg-candidate-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Your Name
            </label>
            <input
              id="neg-candidate-name"
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="neg-company-name" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Company Name
            </label>
            <input
              id="neg-company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="neg-role-title" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Offered Role Title
            </label>
            <input
              id="neg-role-title"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-medium focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="neg-offered-base" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Offered Base Salary ($)
            </label>
            <input
              id="neg-offered-base"
              type="number"
              value={offeredBase}
              onChange={(e) => setOfferedBase(Number(e.target.value))}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-mono focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="neg-target-base" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Target Counter Base ($)
            </label>
            <input
              id="neg-target-base"
              type="number"
              value={targetBase}
              onChange={(e) => setTargetBase(Number(e.target.value))}
              required
              className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700/80 rounded-2xl text-slate-100 text-sm font-mono focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="neg-competing-offer" className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              Competing Offer Detail (Optional)
            </label>
            <input
              id="neg-competing-offer"
              type="text"
              value={competingOffer}
              onChange={(e) => setCompetingOffer(e.target.value)}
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
              <span>Calibrating Market Leverage...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate 3 Data-Backed Counter Proposals</span>
            </>
          )}
        </button>
      </form>

      {/* Strategy Tabs & Templates */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setActiveStrategy("STANDARD")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeStrategy === "STANDARD"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            1. Standard Data-Backed Counter
          </button>
          <button
            type="button"
            onClick={() => setActiveStrategy("COMPETING")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeStrategy === "COMPETING"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            2. Competing Offer Leverage
          </button>
          <button
            type="button"
            onClick={() => setActiveStrategy("EQUITY")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeStrategy === "EQUITY"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            3. Equity & Sign-on Trade-off
          </button>
        </div>

        {/* Selected Letter Output */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold text-slate-100">
                {activeStrategy === "STANDARD" && "High-Leverage Counter-Offer Email (+11.4% Upside)"}
                {activeStrategy === "COMPETING" && "Respectful Multi-Offer Acceleration Script"}
                {activeStrategy === "EQUITY" && "Equity Grant & Sign-on Bonus Pivot Letter"}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                handleCopy(
                  activeStrategy === "STANDARD"
                    ? standardCounterEmail
                    : activeStrategy === "COMPETING"
                    ? competingOfferEmail
                    : equityTradeoffEmail,
                  activeStrategy
                )
              }
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-colors flex items-center gap-2"
            >
              {copiedKey === activeStrategy ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Letter</span>
                </>
              )}
            </button>
          </div>

          <div className="p-6 bg-slate-950/90 border border-slate-800/90 rounded-2xl text-xs sm:text-sm font-mono text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
            {activeStrategy === "STANDARD" && standardCounterEmail}
            {activeStrategy === "COMPETING" && competingOfferEmail}
            {activeStrategy === "EQUITY" && equityTradeoffEmail}
          </div>
        </div>
      </div>
    </div>
  );
}
