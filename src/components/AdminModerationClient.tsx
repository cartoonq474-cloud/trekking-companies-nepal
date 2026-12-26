"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminBlogPanel } from "@/components/AdminBlogPanel";
import {
  CheckCircle2,
  ClipboardCopy,
  ExternalLink,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface AdminReviewRow {
  id: string;
  companySlug: string | null;
  companyName: string;
  routeName: string;
  tripMonth: number;
  tripYear: number;
  pricePaidUsd: number | null;
  overallRating: number;
  subRatingsJson: Record<string, number | null>;
  title: string;
  body: string;
  reviewerName: string;
  isAnonymous: boolean;
  reviewerCountry: string;
  reviewerEmail: string;
  verificationNote: string | null;
  bookingVerified: boolean;
  operatorReply: string | null;
  status: string;
  moderatorNote: string | null;
  createdAt: string;
}

interface AdminSubmissionRow {
  id: string;
  slug: string | null;
  brandName: string;
  legalName: string | null;
  websiteUrl: string;
  foundedYear: number | null;
  hqCity: string;
  hqCountry: string;
  officeAddress: string | null;
  operatorRole: string;
  registrationsJson: Array<{ authorityId: string; regNumber?: string; url?: string }>;
  routeSlugsJson: string[];
  pricingUrl: string | null;
  womenLed: boolean;
  privateAvailable: boolean;
  smallGroupAvailable: boolean;
  editorialSummary: string | null;
  submitterName: string;
  submitterRole: string;
  submitterEmail: string;
  notes: string | null;
  verifiedRegistrations: boolean;
  status: string;
  moderatorNote: string | null;
  createdAt: string;
}

interface AdminCorrectionRow {
  id: string;
  companyName: string;
  affectedField: string;
  proposedCorrection: string;
  evidenceUrl: string;
  submitterRole: string;
  contactEmail: string;
  status: string;
  createdAt: string;
}

interface AdminReplyRow {
  id: string;
  reviewId: string;
  companySlug: string | null;
  companyName: string;
  responderName: string;
  responderRole: string;
  responderEmail: string;
  domainMatchesWebsite: boolean;
  replyBody: string;
  verificationNote: string | null;
  status: string;
  moderatorNote: string | null;
  createdAt: string;
  reviewTitle: string | null;
  reviewRating: number | null;
  reviewRouteName: string | null;
  reviewBodySnippet: string | null;
}

interface ModerationCounts {
  pendingReviews: number;
  pendingSubmissions: number;
  pendingCorrections: number;
  pendingReplies: number;
  approvedReviews: number;
  approvedSubmissions: number;
  approvedReplies: number;
}

function buildYamlDraft(sub: AdminSubmissionRow): string {
  const slug = sub.slug ?? sub.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const today = new Date().toISOString().slice(0, 10);
  return [
    `id: "tcn:org:${slug}"`,
    `slug: "${slug}"`,
    `brandName: "${sub.brandName.replace(/"/g, '\\"')}"`,
    `legalName: ${sub.legalName ? `"${sub.legalName.replace(/"/g, '\\"')}"` : "null"}`,
    `operatorRole: "${sub.operatorRole}"`,
    `foundedYear: ${sub.foundedYear ?? "null"}`,
    `hqCity: "${sub.hqCity}"`,
    `hqCountry: "${sub.hqCountry}"`,
    `websiteUrl: "${sub.websiteUrl}"`,
    `womenLed: ${sub.womenLed}`,
    `privateAvailable: ${sub.privateAvailable}`,
    `smallGroupAvailable: ${sub.smallGroupAvailable}`,
    `routeSlugs: ${JSON.stringify(sub.routeSlugsJson)}`,
    `lastFullAuditAt: "${today}"`,
  ].join("\n");
}

export function AdminModerationClient({
  initialAuthenticated,
  authConfigured,
}: {
  initialAuthenticated: boolean;
  authConfigured: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [passphrase, setPassphrase] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "reviews" | "replies" | "submissions" | "corrections" | "blog"
  >("reviews");
  const [statusFilter, setStatusFilter] = useState<"pending" | "approved" | "rejected" | "all">(
    "pending"
  );
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [counts, setCounts] = useState<ModerationCounts>({
    pendingReviews: 0,
    pendingSubmissions: 0,
    pendingCorrections: 0,
    pendingReplies: 0,
    approvedReviews: 0,
    approvedSubmissions: 0,
    approvedReplies: 0,
  });
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [submissions, setSubmissions] = useState<AdminSubmissionRow[]>([]);
  const [corrections, setCorrections] = useState<AdminCorrectionRow[]>([]);
  const [replies, setReplies] = useState<AdminReplyRow[]>([]);

  // Per-item moderator controls
  const [bookingChecked, setBookingChecked] = useState<Record<string, boolean>>({});
  const [regVerifiedChecked, setRegVerifiedChecked] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [editedReplyDrafts, setEditedReplyDrafts] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadQueues = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/moderation/?status=${statusFilter}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        counts?: ModerationCounts;
        reviews?: AdminReviewRow[];
        submissions?: AdminSubmissionRow[];
        corrections?: AdminCorrectionRow[];
        replies?: AdminReplyRow[];
        error?: string;
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Failed to load moderation queue.");
        return;
      }
      if (data.counts) setCounts(data.counts);
      setReviews(data.reviews ?? []);
      setSubmissions(data.submissions ?? []);
      setCorrections(data.corrections ?? []);
      setReplies(data.replies ?? []);
    } catch {
      setErrorMsg("Network error loading moderation queue.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (authenticated) {
      void loadQueues();
    }
  }, [authenticated, loadQueues]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passphrase }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setLoginError(data.error ?? "Sign-in failed.");
        return;
      }
      setPassphrase("");
      setAuthenticated(true);
    } catch {
      setLoginError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login/", { method: "DELETE" });
    setAuthenticated(false);
    setReviews([]);
    setSubmissions([]);
    setCorrections([]);
    setReplies([]);
  }

  async function runAction(params: {
    entityType: "review" | "company_submission" | "correction" | "review_reply";
    id: string;
    action: "approve" | "reject";
  }) {
    setBusyId(params.id);
    setActionMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/moderation/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: params.entityType,
          id: params.id,
          action: params.action,
          bookingVerified: bookingChecked[params.id] ?? false,
          verifiedRegistrations: regVerifiedChecked[params.id] ?? false,
          operatorReply: replyDrafts[params.id] ?? undefined,
          editedReplyBody: editedReplyDrafts[params.id] ?? undefined,
          moderatorNote: noteDrafts[params.id] ?? undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        item?: { id: string; slug?: string | null; status: string };
      };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Moderation action failed.");
        return;
      }

      if (params.entityType === "company_submission" && params.action === "approve" && data.item?.slug) {
        setActionMsg(
          `Approved & published live at /companies/${data.item.slug}/ (revalidated directory, checker & sitemap).`
        );
      } else {
        setActionMsg(`Saved: ${params.id} marked as ${data.item?.status ?? params.action}.`);
      }
      await loadQueues();
    } catch {
      setErrorMsg("Network error saving moderation action.");
    } finally {
      setBusyId(null);
    }
  }

  async function copyYaml(sub: AdminSubmissionRow) {
    try {
      await navigator.clipboard.writeText(buildYamlDraft(sub));
      setActionMsg(`Copied YAML draft for ${sub.brandName}.`);
    } catch {
      setErrorMsg("Clipboard access denied.");
    }
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-[0_6px_20px_rgba(12,30,46,0.08)] space-y-5">
        <div className="w-11 h-11 rounded-xl bg-[#0C1E2E] text-white flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">Quality-rater sign in</h2>
          <p className="text-sm text-slate-600">
            Enter the moderation passphrase (
            <code className="font-mono text-xs bg-stone-100 px-1.5 py-0.5 rounded">
              ADMIN_MODERATION_SECRET
            </code>
            ) to review pending submissions.
          </p>
        </div>

        {!authConfigured && (
          <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
            Server notice: <strong>ADMIN_MODERATION_SECRET</strong> is not configured in this
            environment yet.
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-pass" className="block text-sm font-semibold text-[#0C1E2E]">
              Moderation passphrase
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              autoComplete="current-password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          {loginError && (
            <div role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {loginError}
            </div>
          )}

          <button
            type="submit"
            disabled={loggingIn || !authConfigured}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] disabled:bg-stone-300 text-white text-sm font-semibold min-h-[44px]"
          >
            {loggingIn ? "Signing in..." : "Sign in to moderation portal"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI bar + controls */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500">Pending reviews</div>
          <div className="font-heading font-bold text-2xl text-[#0C1E2E] tabular-nums">
            {counts.pendingReviews}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500">Pending replies</div>
          <div className="font-heading font-bold text-2xl text-[#0C1E2E] tabular-nums">
            {counts.pendingReplies}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500">Pending listings</div>
          <div className="font-heading font-bold text-2xl text-[#0C1E2E] tabular-nums">
            {counts.pendingSubmissions}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <div className="text-xs text-slate-500">Pending corrections</div>
          <div className="font-heading font-bold text-2xl text-[#0C1E2E] tabular-nums">
            {counts.pendingCorrections}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-emerald-200 p-4">
          <div className="text-xs text-emerald-700">Approved reviews</div>
          <div className="font-heading font-bold text-2xl text-emerald-800 tabular-nums">
            {counts.approvedReviews}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-emerald-200 p-4">
          <div className="text-xs text-emerald-700">Approved replies</div>
          <div className="font-heading font-bold text-2xl text-emerald-800 tabular-nums">
            {counts.approvedReplies}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "reviews"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-300"
            }`}
          >
            Reviews ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("replies")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "replies"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-300"
            }`}
          >
            Operator Replies ({replies.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("submissions")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "submissions"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-300"
            }`}
          >
            Company Listings ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("corrections")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "corrections"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-300"
            }`}
          >
            Corrections ({corrections.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("blog")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "blog"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-300"
            }`}
          >
            Blog Posts
          </button>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter queue status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "pending" | "approved" | "rejected" | "all")
            }
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E]"
          >
            <option value="pending">Pending only</option>
            <option value="approved">Approved / Resolved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All records</option>
          </select>

          <button
            type="button"
            onClick={() => void loadQueues()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-medium text-slate-700 hover:bg-stone-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
          {actionMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
          {errorMsg}
        </div>
      )}

      {/* REVIEWS TAB */}
      {activeTab === "reviews" && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
              No reviews in this status view.
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(12,30,46,0.05)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs bg-stone-100 px-2 py-0.5 rounded text-slate-700">
                        {r.id}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {r.status}
                      </span>
                      <span className="text-sm font-bold text-[#0C1E2E]">{r.overallRating}/5</span>
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#0C1E2E] mt-1">
                      {r.companyName} — {r.routeName} ({r.tripMonth}/{r.tripYear})
                    </h3>
                    <div className="text-xs text-slate-500">
                      Reviewer: {r.reviewerName} {r.isAnonymous ? "(post anonymously)" : ""} ·{" "}
                      {r.reviewerCountry} · Private email: <strong>{r.reviewerEmail}</strong>
                      {r.pricePaidUsd ? ` · Paid: $${r.pricePaidUsd}` : ""}
                    </div>
                  </div>
                </div>

                {r.verificationNote && (
                  <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 text-xs text-teal-950">
                    <strong>Private verification note:</strong> {r.verificationNote}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="font-semibold text-sm text-[#0C1E2E]">{r.title}</div>
                  <p className="text-sm text-slate-700 whitespace-pre-line">{r.body}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-stone-100">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-600">
                      Optional operator reply (published publicly)
                    </label>
                    <textarea
                      rows={2}
                      value={replyDrafts[r.id] ?? r.operatorReply ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-600">
                      Internal moderator note (private)
                    </label>
                    <textarea
                      rows={2}
                      value={noteDrafts[r.id] ?? r.moderatorNote ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0C1E2E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bookingChecked[r.id] ?? r.bookingVerified}
                      onChange={(e) =>
                        setBookingChecked((prev) => ({ ...prev, [r.id]: e.target.checked }))
                      }
                      className="rounded border-stone-300 text-[#0D6E6E]"
                    />
                    <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" />
                    Mark as Booking-Verified
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => runAction({ entityType: "review", id: r.id, action: "approve" })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => runAction({ entityType: "review", id: r.id, action: "reject" })}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* OPERATOR REPLIES TAB */}
      {activeTab === "replies" && (
        <div className="space-y-4">
          {replies.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
              No operator replies in this status view.
            </div>
          ) : (
            replies.map((rep) => (
              <div
                key={rep.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(12,30,46,0.05)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs bg-stone-100 px-2 py-0.5 rounded text-slate-700">
                        {rep.id}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {rep.status}
                      </span>
                      {rep.domainMatchesWebsite ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Company domain match ✓
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                          External email — verify manually
                        </span>
                      )}
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#0C1E2E] mt-1">
                      Reply for {rep.companyName}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Responder: <strong>{rep.responderName}</strong> ({rep.responderRole}) ·
                      Private email: <strong>{rep.responderEmail}</strong>
                    </div>
                  </div>

                  {rep.companySlug && (
                    <Link
                      href={`/companies/${rep.companySlug}/#reviews`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E] hover:underline"
                    >
                      View profile
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>

                {/* Target review context */}
                <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-[#0C1E2E]">
                    Target review ({rep.reviewId})
                    {rep.reviewRouteName ? ` · ${rep.reviewRouteName}` : ""}
                    {rep.reviewRating ? ` · ${rep.reviewRating}/5` : ""}
                  </div>
                  {rep.reviewTitle && <div className="font-medium">{rep.reviewTitle}</div>}
                  {rep.reviewBodySnippet && (
                    <p className="text-slate-600">
                      {rep.reviewBodySnippet}
                      {rep.reviewBodySnippet.length >= 220 ? "…" : ""}
                    </p>
                  )}
                </div>

                {rep.verificationNote && (
                  <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 text-xs text-teal-950">
                    <strong>Private verification note:</strong> {rep.verificationNote}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-600">
                      Official reply text (editable before publishing)
                    </label>
                    <textarea
                      rows={4}
                      value={editedReplyDrafts[rep.id] ?? rep.replyBody}
                      onChange={(e) =>
                        setEditedReplyDrafts((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-600">
                      Internal moderator note (private)
                    </label>
                    <textarea
                      rows={4}
                      value={noteDrafts[rep.id] ?? rep.moderatorNote ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={busyId === rep.id}
                    onClick={() =>
                      runAction({ entityType: "review_reply", id: rep.id, action: "approve" })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve &amp; Publish Reply
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rep.id}
                    onClick={() =>
                      runAction({ entityType: "review_reply", id: rep.id, action: "reject" })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* COMPANY SUBMISSIONS TAB */}
      {activeTab === "submissions" && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
              No company listing submissions in this status view.
            </div>
          ) : (
            submissions.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(12,30,46,0.05)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs bg-stone-100 px-2 py-0.5 rounded text-slate-700">
                        {s.id}
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {s.status}
                      </span>
                      {s.slug && (
                        <Link
                          href={`/companies/${s.slug}/`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E] hover:underline"
                        >
                          Live: /companies/{s.slug}/
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#0C1E2E] mt-1">
                      {s.brandName}
                      {s.legalName ? ` (${s.legalName})` : ""}
                    </h3>
                    <div className="text-xs text-slate-600">
                      {s.hqCity}, {s.hqCountry} ·{" "}
                      <a
                        href={s.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0D6E6E] hover:underline"
                      >
                        {s.websiteUrl}
                      </a>
                      {s.foundedYear ? ` · Est. ${s.foundedYear}` : ""}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Submitted by {s.submitterName} ({s.submitterRole}) ·{" "}
                      <strong>{s.submitterEmail}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyYaml(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-medium text-slate-700 hover:bg-stone-50"
                  >
                    <ClipboardCopy className="w-3.5 h-3.5" />
                    Copy YAML Draft
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 bg-[#FAF8F5] rounded-xl p-4 border border-stone-200">
                  <div>
                    <strong>Routes:</strong> {s.routeSlugsJson.join(", ")}
                  </div>
                  <div>
                    <strong>Role:</strong> {s.operatorRole}
                  </div>
                  <div className="sm:col-span-2">
                    <strong>Registrations reported:</strong>{" "}
                    {s.registrationsJson.length > 0
                      ? s.registrationsJson
                          .map((reg) => `${reg.authorityId.toUpperCase()}: ${reg.regNumber ?? "—"}`)
                          .join(" · ")
                      : "None submitted"}
                  </div>
                  {s.editorialSummary && (
                    <div className="sm:col-span-2">
                      <strong>Summary:</strong> {s.editorialSummary}
                    </div>
                  )}
                  {s.notes && (
                    <div className="sm:col-span-2">
                      <strong>Notes:</strong> {s.notes}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0C1E2E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regVerifiedChecked[s.id] ?? s.verifiedRegistrations}
                      onChange={(e) =>
                        setRegVerifiedChecked((prev) => ({ ...prev, [s.id]: e.target.checked }))
                      }
                      className="rounded border-stone-300 text-[#0D6E6E]"
                    />
                    Registrations verified against public registry
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() =>
                        runAction({
                          entityType: "company_submission",
                          id: s.id,
                          action: "approve",
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve &amp; Publish Live
                    </button>
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() =>
                        runAction({
                          entityType: "company_submission",
                          id: s.id,
                          action: "reject",
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CORRECTIONS TAB */}
      {activeTab === "corrections" && (
        <div className="space-y-4">
          {corrections.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-slate-500">
              No correction requests in this status view.
            </div>
          ) : (
            corrections.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 space-y-3 shadow-[0_1px_2px_rgba(12,30,46,0.05)]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs bg-stone-100 px-2 py-0.5 rounded text-slate-700">
                    {c.id}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    {c.status}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base text-[#0C1E2E]">
                  {c.companyName} — {c.affectedField}
                </h3>
                <p className="text-sm text-slate-700">{c.proposedCorrection}</p>
                <div className="text-xs text-slate-500">
                  Evidence:{" "}
                  <a
                    href={c.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0D6E6E] hover:underline"
                  >
                    {c.evidenceUrl}
                  </a>{" "}
                  · {c.submitterRole} · {c.contactEmail}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() =>
                      runAction({ entityType: "correction", id: c.id, action: "approve" })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() =>
                      runAction({ entityType: "correction", id: c.id, action: "reject" })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
      {/* BLOG POSTS TAB */}
      {activeTab === "blog" && (
        <AdminBlogPanel onUnauthorized={() => setAuthenticated(false)} />
      )}
    </div>
  );
}
