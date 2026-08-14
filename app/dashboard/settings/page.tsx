"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  ShieldCheck,
  Smartphone,
  Mail,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Laptop,
  CheckCircle2,
  Plus,
  Unlink,
  Lock,
  Key,
} from "lucide-react";
import { EmailOtpModal } from "@/components/auth/EmailOtpModal";
import { MobileOtpModal } from "@/components/auth/MobileOtpModal";
import { TotpSetupModal } from "@/components/auth/TotpSetupModal";

interface SessionInfo {
  id: string;
  isCurrent: boolean;
  deviceInfo: string;
  ipAddress: string;
  lastActiveAt: string;
  createdAt: string;
}

interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  image: string | null;
  accounts: { provider: string; providerAccountId: string; createdAt: string }[];
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Modals for linking identities
  const [isLinkEmailOpen, setIsLinkEmailOpen] = useState(false);
  const [isLinkPhoneOpen, setIsLinkPhoneOpen] = useState(false);
  const [isTotpOpen, setIsTotpOpen] = useState(false);
  const [has2FaEnabled, setHas2FaEnabled] = useState(false);

  // Danger Zone - Account Deletion Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [sessionRes, sessionsListRes] = await Promise.all([
        fetch("/api/auth/session"),
        fetch("/api/user/sessions"),
      ]);

      const sessionData = await sessionRes.json();
      const sessionsListData = await sessionsListRes.json();

      if (sessionData.authenticated && sessionData.user) {
        setUser(sessionData.user);
      }
      if (sessionsListData.success && sessionsListData.sessions) {
        setSessions(sessionsListData.sessions);
      }
    } catch {
      setStatusMessage({ type: "error", text: "Failed to load account settings." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUnlink = async (type: "google" | "email" | "phone") => {
    if (!confirm(`Are you sure you want to unlink your ${type.toUpperCase()} login method?`)) return;

    setStatusMessage(null);
    try {
      const res = await fetch("/api/user/unlink", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMessage({ type: "error", text: data.error || "Failed to unlink method." });
        return;
      }

      setStatusMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setStatusMessage({ type: "error", text: "Network error unlinking method." });
    }
  };

  const handleRevokeSession = async (sessionId?: string, revokeAllOthers = false) => {
    try {
      const res = await fetch("/api/user/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, revokeAllOthers }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setStatusMessage({ type: "error", text: data.error || "Failed to revoke session." });
        return;
      }

      setStatusMessage({ type: "success", text: data.message });
      loadData();
    } catch {
      setStatusMessage({ type: "error", text: "Network error revoking session." });
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm.");
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch("/api/user/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirmationText }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setDeleteError(data.error || "Failed to delete account.");
        setIsDeleting(false);
        return;
      }

      window.location.href = "/login?error=Account+and+all+data+permanently+deleted.";
    } catch {
      setDeleteError("Network error during account deletion.");
      setIsDeleting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center py-28">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  const hasGoogle = user.accounts.some((a) => a.provider === "google");

  return (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="pb-8 border-b border-slate-800/80">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Settings className="w-8 h-8 text-indigo-400" />
          <span>Account & Security Settings</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 mt-2 max-w-2xl leading-relaxed">
          Manage your multi-channel authentication methods, 2FA authenticator app, active device sessions, and privacy controls.
        </p>
      </div>

      {/* Status Notifications */}
      {statusMessage && (
        <div
          className={`p-4 sm:p-5 rounded-2xl text-sm flex items-center gap-3 ${
            statusMessage.type === "success"
              ? "bg-emerald-950/50 border border-emerald-800/80 text-emerald-200"
              : "bg-red-950/50 border border-red-800/80 text-red-200"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <span className="font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* 1. Linked Identities Section */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-indigo-400" />
            <span>Multi-Channel Sign-In Identities</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Link multiple verification methods to your account so you can sign in via Google, Email, or Phone number interchangeably.
          </p>
        </div>

        <div className="space-y-4">
          {/* Google Identity */}
          <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-slate-200 block">Google Account</span>
                <span className="text-xs text-slate-400">
                  {hasGoogle ? "Linked and verified via Google OAuth 2.0" : "Not connected"}
                </span>
              </div>
            </div>

            {hasGoogle ? (
              <button
                type="button"
                onClick={() => handleUnlink("google")}
                className="px-4 py-2 bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-800 text-slate-400 hover:text-red-300 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 self-start sm:self-auto"
              >
                <Unlink className="w-4 h-4" />
                <span>Unlink</span>
              </button>
            ) : (
              <a
                href="/api/auth/google"
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Connect Google</span>
              </a>
            )}
          </div>

          {/* Email Identity */}
          <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-emerald-400 shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-slate-200 block">Email OTP Identity</span>
                <span className="text-xs sm:text-sm text-slate-400 font-mono">
                  {user.email ? `${user.email} (Verified)` : "No email linked"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setIsLinkEmailOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{user.email ? "Change Email" : "Link Email"}</span>
              </button>
              {user.email && (
                <button
                  type="button"
                  onClick={() => handleUnlink("email")}
                  className="p-2.5 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-xl transition-colors"
                  title="Unlink Email"
                >
                  <Unlink className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile Identity */}
          <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-indigo-400 shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-slate-200 block">Mobile SMS Identity</span>
                <span className="text-xs sm:text-sm text-slate-400 font-mono">
                  {user.phone ? `${user.phone} (Verified)` : "No mobile phone linked"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setIsLinkPhoneOpen(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{user.phone ? "Change Phone" : "Link Mobile"}</span>
              </button>
              {user.phone && (
                <button
                  type="button"
                  onClick={() => handleUnlink("phone")}
                  className="p-2.5 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-xl transition-colors"
                  title="Unlink Phone"
                >
                  <Unlink className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 2-Factor Authentication (TOTP) */}
          <div className="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-amber-400 shrink-0">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold text-slate-200 block">Authenticator App (2FA)</span>
                <span className="text-xs sm:text-sm text-slate-400">
                  {has2FaEnabled
                    ? "Active (Google Authenticator / Authy)"
                    : "Add an extra layer of security with TOTP 6-digit codes"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsTotpOpen(true)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{has2FaEnabled ? "Reconfigure 2FA" : "Enable 2FA"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Active Multi-Device Sessions */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2.5">
              <Laptop className="w-5 h-5 text-indigo-400" />
              <span>Active Browser & Device Sessions</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              View all devices currently signed in to your AI career workspace.
            </p>
          </div>

          {sessions.length > 1 && (
            <button
              type="button"
              onClick={() => handleRevokeSession(undefined, true)}
              className="px-4 py-2 bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-800/80 text-slate-300 hover:text-red-200 text-xs font-bold rounded-xl transition-colors self-start sm:self-auto shadow-sm"
            >
              Revoke All Other Sessions
            </button>
          )}
        </div>

        <div className="space-y-3">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                sess.isCurrent
                  ? "bg-indigo-950/20 border-indigo-500/30"
                  : "bg-slate-950/80 border-slate-800"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-200">{sess.deviceInfo}</span>
                    {sess.isCurrent && (
                      <span className="px-2.5 py-0.5 bg-emerald-950/60 border border-emerald-800 text-emerald-400 text-xs font-bold rounded-full">
                        Current Session
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    IP: {sess.ipAddress} • Last active {new Date(sess.lastActiveAt).toLocaleString()}
                  </p>
                </div>
              </div>

              {!sess.isCurrent && (
                <button
                  type="button"
                  onClick={() => handleRevokeSession(sess.id)}
                  className="px-4 py-1.5 bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-800/80 text-slate-400 hover:text-red-300 text-xs font-bold rounded-xl transition-colors self-start sm:self-auto"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 3. Danger Zone */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-red-950/80 bg-red-950/15 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-red-300 flex items-center gap-2.5">
            <Trash2 className="w-5 h-5 text-red-400" />
            <span>Danger Zone • Delete Account & Purge Data</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
            Permanently delete your user profile, all uploaded resumes, ATS scores, linked OAuth credentials, and active sessions. This action is irreversible.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsDeleteModalOpen(true);
            setDeleteConfirmationText("");
            setDeleteError(null);
          }}
          className="px-5 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs sm:text-sm font-bold rounded-2xl transition-all hover:border-red-500"
        >
          Delete Account & Purge Data
        </button>
      </section>

      {/* Modals */}
      <EmailOtpModal
        isOpen={isLinkEmailOpen}
        onClose={() => setIsLinkEmailOpen(false)}
        linkMode={true}
        onSuccess={() => {
          setIsLinkEmailOpen(false);
          setStatusMessage({ type: "success", text: "Email linked successfully!" });
          loadData();
        }}
      />

      <MobileOtpModal
        isOpen={isLinkPhoneOpen}
        onClose={() => setIsLinkPhoneOpen(false)}
        linkMode={true}
        onSuccess={() => {
          setIsLinkPhoneOpen(false);
          setStatusMessage({ type: "success", text: "Mobile phone linked successfully!" });
          loadData();
        }}
      />

      <TotpSetupModal
        isOpen={isTotpOpen}
        onClose={() => setIsTotpOpen(false)}
        onSuccess={() => {
          setHas2FaEnabled(true);
          setStatusMessage({ type: "success", text: "2-Factor Authentication enabled successfully!" });
          loadData();
        }}
      />

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-red-900/60 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-red-950/60 border border-red-800 flex items-center justify-center text-red-400 mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-white">Confirm Permanent Deletion</h3>
              <p className="text-xs sm:text-sm text-slate-400">
                This will permanently delete your account, saved ATS analyses, linked identities, and session tokens.
              </p>
            </div>

            {deleteError && (
              <div className="p-3.5 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-200">
                {deleteError}
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="delete-confirm-input" className="block text-xs font-bold text-slate-300">
                Type <span className="text-red-400 font-mono font-bold">DELETE</span> to confirm:
              </label>
              <input
                id="delete-confirm-input"
                type="text"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 font-mono text-sm focus:border-red-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isDeleting}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting || deleteConfirmationText !== "DELETE"}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-red-600/30 transition-all disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
