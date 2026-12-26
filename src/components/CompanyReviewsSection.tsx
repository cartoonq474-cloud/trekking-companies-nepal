"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  MessageSquarePlus,
  ShieldCheck,
  Star,
  ThumbsUp,
} from "lucide-react";
import type { CompanyReviewSummary, PublicTravelerReview } from "@/lib/data/liveData";

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const SUB_LABELS: Array<{
  key: keyof CompanyReviewSummary["subAverages"];
  label: string;
}> = [
  { key: "guideQuality", label: "Guide knowledge" },
  { key: "safetyAltitude", label: "Altitude safety" },
  { key: "priceTransparency", label: "Pricing honesty" },
  { key: "porterWelfare", label: "Porter welfare" },
  { key: "communication", label: "Communication" },
];

function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "w-5 h-5" : "w-4 h-4";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= Math.round(rating)
              ? "fill-amber-400 text-amber-500"
              : "text-stone-300"
          }`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function CompanyReviewsSection({
  reviews,
  summary,
  companySlug,
  companyName,
  showCompanyLink = false,
  id = "reviews",
}: {
  reviews: PublicTravelerReview[];
  summary: CompanyReviewSummary;
  companySlug?: string;
  companyName?: string;
  showCompanyLink?: boolean;
  id?: string;
}) {
  const [shieldOpen, setShieldOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "highest" | "lowest" | "helpful">("newest");
  const [routeFilter, setRouteFilter] = useState<string>("all");
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const [helpfulOverrides, setHelpfulOverrides] = useState<Record<string, number>>({});

  const routeOptions = useMemo(() => {
    const names = new Set<string>();
    for (const r of reviews) names.add(r.routeName);
    return Array.from(names).sort();
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    let list = reviews;
    if (routeFilter !== "all") {
      list = list.filter((r) => r.routeName === routeFilter);
    }
    const copy = [...list];
    if (sortBy === "highest") {
      copy.sort((a, b) => b.overallRating - a.overallRating);
    } else if (sortBy === "lowest") {
      copy.sort((a, b) => a.overallRating - b.overallRating);
    } else if (sortBy === "helpful") {
      copy.sort(
        (a, b) =>
          (helpfulOverrides[b.id] ?? b.helpfulCount) -
          (helpfulOverrides[a.id] ?? a.helpfulCount)
      );
    } else {
      copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return copy;
  }, [reviews, routeFilter, sortBy, helpfulOverrides]);

  async function handleHelpfulVote(reviewId: string) {
    if (votedIds[reviewId]) return;
    setVotedIds((prev) => ({ ...prev, [reviewId]: true }));
    try {
      const res = await fetch("/api/reviews/helpful/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId }),
      });
      if (!res.ok) {
        setVotedIds((prev) => ({ ...prev, [reviewId]: false }));
        return;
      }
      const data = (await res.json()) as { helpfulCount?: number };
      if (typeof data.helpfulCount === "number") {
        setHelpfulOverrides((prev) => ({ ...prev, [reviewId]: data.helpfulCount as number }));
      }
    } catch {
      setVotedIds((prev) => ({ ...prev, [reviewId]: false }));
    }
  }

  const writeHref = companySlug
    ? `/write-review/?company=${encodeURIComponent(companySlug)}`
    : "/write-review/";

  return (
    <section id={id} className="scroll-mt-32 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
            {companyName ? `Traveler reviews for ${companyName}` : "Verified traveler reviews"}
          </h2>
          <p className="text-sm text-slate-600">
            Moderated first-hand reports — never auto-published, never paid for removal.
          </p>
        </div>

        <Link
          href={writeHref}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors min-h-[42px] whitespace-nowrap"
        >
          <MessageSquarePlus className="w-4 h-4" />
          Write a review
        </Link>
      </div>

      {/* Empty state: dignified invitation card — zero fake 0.0 stars */}
      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#0D6E6E] text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Human-moderated reviews only
          </div>
          <h3 className="font-heading font-bold text-xl text-[#0C1E2E]">
            {companyName
              ? `No approved traveler reviews for ${companyName} yet`
              : "No approved traveler reviews yet"}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
            We do not scrape or import third-party star scores. Every review shown here is submitted
            directly by a trekker and checked by a TCN quality rater before going live.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href={writeHref}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0C1E2E] hover:bg-[#16344d] text-white text-sm font-semibold transition-colors min-h-[42px]"
            >
              {companyName
                ? `Been on a trek with ${companyName}? Write a review`
                : "Be the first to write a review"}
            </Link>
            <Link
              href="/methodology/"
              className="text-sm font-semibold text-[#0D6E6E] hover:underline"
            >
              How we check reviews →
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Verification shield accordion */}
          <div className="bg-teal-50/70 border border-teal-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShieldOpen(!shieldOpen)}
              aria-expanded={shieldOpen}
              className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0C1E2E]">
                <ShieldCheck className="w-5 h-5 text-[#0D6E6E] shrink-0" />
                <span>Every review is manually checked by our team before publishing</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#0D6E6E] shrink-0 transition-transform ${
                  shieldOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {shieldOpen && (
              <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-teal-200/70 space-y-1.5">
                <p>
                  <strong>Verified Review:</strong> Read by a TCN quality rater for genuine Nepal
                  trek detail, clear policy compliance, and non-AI originality.
                </p>
                <p>
                  <strong>Booking-Verified:</strong> Reviewer also provided a private permit,
                  invoice, or itinerary reference checked offline by our moderation team.
                </p>
              </div>
            )}
          </div>

          {/* Summary card (company profile context) */}
          {companyName && (
            <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 space-y-2 md:border-r border-stone-100 md:pr-6">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-heading font-bold text-4xl text-[#0C1E2E] tabular-nums">
                    {summary.avgRating.toFixed(1)}
                  </span>
                  <span className="text-sm text-slate-500">/ 5.0</span>
                </div>
                <StarRow rating={summary.avgRating} size="md" />
                <div className="text-xs text-slate-600 tabular-nums">
                  {summary.count} approved {summary.count === 1 ? "review" : "reviews"}
                  {summary.bookingVerifiedCount > 0 &&
                    ` · ${summary.bookingVerifiedCount} booking-verified`}
                </div>
              </div>

              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {SUB_LABELS.map(({ key, label }) => {
                  const val = summary.subAverages[key];
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium">{label}</span>
                        <span className="font-semibold text-[#0C1E2E] tabular-nums">
                          {val !== null ? `${val.toFixed(1)} / 5` : "—"}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0D6E6E]"
                          style={{ width: `${val !== null ? (val / 5) * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filter & sort bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {routeOptions.length > 1 && (
                <select
                  aria-label="Filter reviews by trek route"
                  value={routeFilter}
                  onChange={(e) => setRouteFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm text-[#0C1E2E]"
                >
                  <option value="all">All routes ({reviews.length})</option>
                  {routeOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "highest" | "lowest" | "helpful")
              }
              className="px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm text-[#0C1E2E]"
            >
              <option value="newest">Newest first</option>
              <option value="highest">Highest rated</option>
              <option value="lowest">Lowest rated</option>
              <option value="helpful">Most helpful</option>
            </select>
          </div>

          {/* Review cards */}
          <div className="space-y-4">
            {filteredReviews.map((rev) => {
              const monthLabel = MONTH_SHORT[(rev.tripMonth - 1) % 12] ?? "";
              const votes = helpfulOverrides[rev.id] ?? rev.helpfulCount;
              const voted = Boolean(votedIds[rev.id]);
              return (
                <article
                  key={rev.id}
                  className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#0C1E2E]">
                          {rev.displayName}
                        </span>
                        <span className="text-xs text-slate-500">· {rev.reviewerCountry}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          {rev.bookingVerified ? "Booking-Verified" : "Verified Review"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[#0C1E2E] font-medium">
                          {rev.routeName}
                        </span>
                        <span className="tabular-nums">
                          {monthLabel} {rev.tripYear}
                        </span>
                        {rev.pricePaidUsd !== null && (
                          <span className="tabular-nums">
                            · Reported paid: ${rev.pricePaidUsd.toLocaleString()}
                          </span>
                        )}
                        {showCompanyLink && (
                          <span>
                            · Operator:{" "}
                            {rev.companySlug ? (
                              <Link
                                href={`/companies/${rev.companySlug}/`}
                                className="font-semibold text-[#0D6E6E] hover:underline"
                              >
                                {rev.companyName}
                              </Link>
                            ) : (
                              <strong className="text-[#0C1E2E]">{rev.companyName}</strong>
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <StarRow rating={rev.overallRating} />
                      <span className="font-heading font-bold text-sm text-[#0C1E2E] tabular-nums">
                        {rev.overallRating}.0
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-heading font-bold text-base sm:text-lg text-[#0C1E2E]">
                      {rev.title}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {rev.body}
                    </p>
                  </div>

                  {/* Sub-ratings chips */}
                  <div className="flex flex-wrap gap-2">
                    {SUB_LABELS.map(({ key, label }) => {
                      const val = rev.subRatings[key];
                      if (val === null || val === undefined) return null;
                      return (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-stone-200 text-xs text-slate-700 tabular-nums"
                        >
                          <span>{label}:</span>
                          <strong className="text-[#0C1E2E]">{val}/5</strong>
                        </span>
                      );
                    })}
                  </div>

                  {rev.operatorReply && (
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-1">
                      <div className="text-xs font-semibold text-[#0C1E2E]">
                        Operator response (published via moderation)
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{rev.operatorReply}</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={voted}
                      onClick={() => handleHelpfulVote(rev.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        voted
                          ? "bg-teal-50 border-teal-200 text-[#0D6E6E] cursor-default"
                          : "bg-white border-stone-200 text-slate-600 hover:border-[#0D6E6E] hover:text-[#0D6E6E]"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{voted ? "Marked helpful" : "Helpful"}</span>
                      <span className="tabular-nums">({votes})</span>
                    </button>

                    <span className="text-[11px] text-slate-400 tabular-nums">
                      Approved review · {rev.createdAt.slice(0, 10)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
