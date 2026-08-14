"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Clock,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Key,
} from "lucide-react";

interface AuditLogItem {
  id: string;
  action: string;
  ipAddress: string;
  userAgent: string;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export default function SecurityPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/user/security-logs");
      const data = await res.json();
      if (data.success && data.logs) {
        setLogs(data.logs);
      }
    } catch {
      console.error("Failed to load audit logs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getActionBadge = (action: string) => {
    if (action.includes("LOGIN")) {
      return (
        <span className="px-3 py-1 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> {action}
        </span>
      );
    }
    if (action.includes("OTP_SENT")) {
      return (
        <span className="px-3 py-1 rounded-xl bg-indigo-950/60 border border-indigo-800 text-indigo-300 text-xs font-bold flex items-center gap-1.5">
          <Key className="w-3.5 h-3.5" /> {action}
        </span>
      );
    }
    if (action.includes("LINKED")) {
      return (
        <span className="px-3 py-1 rounded-xl bg-blue-950/60 border border-blue-800 text-blue-300 text-xs font-bold flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" /> {action}
        </span>
      );
    }
    if (action.includes("REVOKED") || action.includes("DELETED") || action.includes("FAILED")) {
      return (
        <span className="px-3 py-1 rounded-xl bg-red-950/60 border border-red-800 text-red-400 text-xs font-bold flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5" /> {action}
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">
        {action}
      </span>
    );
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8 border-b border-slate-800/80">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-indigo-400" />
            <span>Security & Audit Telemetry</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Real-time security logs of authentications, multi-identity linking, session invalidations, and single-use OTP verification events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            fetchLogs();
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-bold text-slate-200 transition-colors self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Security Status Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Account Protection
          </span>
          <p className="text-base font-bold text-emerald-400 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Hardened & Monitored
          </p>
        </div>
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Brute-Force Defense
          </span>
          <p className="text-base font-bold text-slate-200">Active Sliding-Window Limits</p>
        </div>
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Session Cookie Type
          </span>
          <p className="text-base font-bold text-indigo-300">HTTP-Only / SameSite=Lax</p>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-200">Recent Security Activity Feed</h2>
          <span className="text-xs text-slate-400 font-mono font-semibold">{logs.length} logged events</span>
        </div>

        {isLoading ? (
          <div className="py-20 text-center">
            <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-3" />
            <span className="text-sm text-slate-400 font-medium">Loading audit events...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-20 text-center text-sm text-slate-400">
            No audit records logged yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-900/30 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    {getActionBadge(log.action)}
                    <span className="text-xs text-slate-400 font-mono font-medium">
                      IP: {log.ipAddress}
                    </span>
                  </div>
                  {log.details && (
                    <div className="text-xs text-slate-300 font-mono bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 inline-block">
                      {JSON.stringify(log.details)}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0 font-medium">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
