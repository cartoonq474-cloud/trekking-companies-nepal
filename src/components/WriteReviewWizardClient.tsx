"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Lock,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";

export interface ReviewWizardCompanyOption {
  slug: string;
  brandName: string;
  hqCity: string;
  hqCountry: string;
}

export interface ReviewWizardRouteOption {
  slug: string;
  name: string;
  regionName: string;
}

const OTHER_NEPAL_TREKS = [
  "Mardi Himal Trek",
  "Ghorepani Poon Hill Trek",
  "Three Passes Trek (Khumbu)",
  "Gokyo Lakes Trek",
  "Nar Phu Valley Trek",
  "Langtang Gosainkunda Trek",
  "Tsum Valley Trek",
  "Upper Dolpo Trek",
  "Lower Dolpo Trek",
  "Makalu Base Camp Trek",
  "Pikey Peak Trek",
  "Khopra Danda Trek",
  "Island Peak / Mera Peak Climb",
  "Other Nepal trek",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const YEARS = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];

type SubRatingKey =
  | "guideQuality"
  | "safetyAltitude"
  | "priceTransparency"
  | "porterWelfare"
  | "communication";

const SUB_RATING_FIELDS: Array<{ key: SubRatingKey; label: string; hint: string }> = [
  {
    key: "guideQuality",
    label: "Guide knowledge & English",
    hint: "Route familiarity, pacing, cultural context, and communication on the trail.",
  },
  {
    key: "safetyAltitude",
    label: "Altitude safety & acclimatization",
    hint: "Rest days, symptom checks, oxygen/oximeter availability, and emergency plan.",
  },
  {
    key: "priceTransparency",
    label: "Pricing & inclusions honesty",
    hint: "Whether the final bill matched the written quote without surprise trail costs.",
  },
  {
    key: "porterWelfare",
    label: "Porter welfare & gear",
    hint: "Reasonable pack loads, warm clothing/boots, shelter, and fair treatment.",
  },
  {
    key: "communication",
    label: "Pre-trip communication",
    hint: "Responsiveness, permit guidance, and clarity before you landed in Nepal.",
  },
];

function StarPicker({
  value,
  onChange,
  label,
  disabled = false,
}: {
  value: number | null;
  onChange: (n: number) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = value !== null && star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-label={`${star} out of 5`}
            aria-checked={value === star}
            role="radio"
            onClick={() => onChange(star)}
            className={`p-1 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E6E] ${
              disabled ? "opacity-40 cursor-not-allowed" : "hover:bg-amber-50 cursor-pointer"
            }`}
          >
            <Star
              className={`w-6 h-6 ${
                active ? "fill-amber-400 text-amber-500" : "text-stone-300"
              }`}
            />
          </button>
        );
      })}
      {value !== null && !disabled && (
        <span className="ml-2 text-xs font-semibold text-[#0C1E2E] tabular-nums">{value}/5</span>
      )}
    </div>
  );
}

export function WriteReviewWizardClient({
  companies,
  routes,
  initialCompanySlug,
}: {
  companies: ReviewWizardCompanyOption[];
  routes: ReviewWizardRouteOption[];
  initialCompanySlug?: string;
}) {
  const preselected = initialCompanySlug
    ? companies.find((c) => c.slug === initialCompanySlug) ?? null
    : null;

  const [openStep, setOpenStep] = useState<number>(preselected ? 2 : 1);

  // Step 1: Company
  const [companyQuery, setCompanyQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<ReviewWizardCompanyOption | null>(
    preselected
  );
  const [manualCompanyMode, setManualCompanyMode] = useState(false);
  const [manualCompanyName, setManualCompanyName] = useState("");

  // Step 2: Trek & date
  const [selectedRouteValue, setSelectedRouteValue] = useState("");
  const [customRouteName, setCustomRouteName] = useState("");
  const [tripMonth, setTripMonth] = useState<number>(10);
  const [tripYear, setTripYear] = useState<number>(2026);
  const [pricePaidUsd, setPricePaidUsd] = useState("");

  // Step 3: Ratings
  const [overallRating, setOverallRating] = useState<number | null>(null);
  const [subRatings, setSubRatings] = useState<Record<SubRatingKey, number | null>>({
    guideQuality: null,
    safetyAltitude: null,
    priceTransparency: null,
    porterWelfare: null,
    communication: null,
  });
  const [naFlags, setNaFlags] = useState<Record<SubRatingKey, boolean>>({
    guideQuality: false,
    safetyAltitude: false,
    priceTransparency: false,
    porterWelfare: false,
    communication: false,
  });

  // Step 4: Story
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // Step 5: Reviewer info
  const [reviewerName, setReviewerName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reviewerCountry, setReviewerCountry] = useState("");
  const [reviewerEmail, setReviewerEmail] = useState("");
  const [verificationNote, setVerificationNote] = useState("");
  const [agreedHonest, setAgreedHonest] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const filteredCompanies = useMemo(() => {
    const q = companyQuery.trim().toLowerCase();
    if (!q) return companies.slice(0, 12);
    return companies
      .filter(
        (c) =>
          c.brandName.toLowerCase().includes(q) ||
          c.hqCity.toLowerCase().includes(q) ||
          c.slug.includes(q)
      )
      .slice(0, 16);
  }, [companies, companyQuery]);

  const effectiveCompanyName = manualCompanyMode
    ? manualCompanyName.trim()
    : selectedCompany?.brandName ?? "";
  const effectiveCompanySlug = manualCompanyMode ? null : selectedCompany?.slug ?? null;

  const selectedCanonicalRoute = routes.find((r) => `canonical:${r.slug}` === selectedRouteValue);
  const effectiveRouteSlug = selectedCanonicalRoute ? selectedCanonicalRoute.slug : null;
  const effectiveRouteName = selectedCanonicalRoute
    ? selectedCanonicalRoute.name
    : selectedRouteValue === "other:Other Nepal trek"
      ? customRouteName.trim()
      : selectedRouteValue.startsWith("other:")
        ? selectedRouteValue.slice("other:".length)
        : "";

  const step1Done = effectiveCompanyName.length >= 2;
  const step2Done = effectiveRouteName.length >= 2 && tripMonth >= 1 && tripYear >= 2018;
  const step3Done = overallRating !== null;
  const step4Done = title.trim().length >= 5 && body.trim().length >= 40;
  const step5Done =
    reviewerName.trim().length >= 2 &&
    reviewerCountry.trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reviewerEmail.trim()) &&
    agreedHonest;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!step1Done) {
      setOpenStep(1);
      setErrorMsg("Please select or enter the trekking company.");
      return;
    }
    if (!step2Done) {
      setOpenStep(2);
      setErrorMsg("Please select the trek route and trip date.");
      return;
    }
    if (!step3Done || overallRating === null) {
      setOpenStep(3);
      setErrorMsg("Please give an overall rating from 1 to 5 stars.");
      return;
    }
    if (!step4Done) {
      setOpenStep(4);
      setErrorMsg("Please add a headline (5+ characters) and story (40+ characters).");
      return;
    }
    if (!step5Done) {
      setOpenStep(5);
      setErrorMsg("Please fill in your name, country, valid private email, and confirmation box.");
      return;
    }

    const parsedPrice = pricePaidUsd.trim() ? Math.round(Number(pricePaidUsd)) : null;

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companySlug: effectiveCompanySlug,
          companyName: effectiveCompanyName,
          routeSlug: effectiveRouteSlug,
          routeName: effectiveRouteName,
          tripMonth,
          tripYear,
          pricePaidUsd:
            parsedPrice !== null && Number.isFinite(parsedPrice) ? parsedPrice : null,
          overallRating,
          subRatings: {
            guideQuality: naFlags.guideQuality ? null : subRatings.guideQuality,
            safetyAltitude: naFlags.safetyAltitude ? null : subRatings.safetyAltitude,
            priceTransparency: naFlags.priceTransparency ? null : subRatings.priceTransparency,
            porterWelfare: naFlags.porterWelfare ? null : subRatings.porterWelfare,
            communication: naFlags.communication ? null : subRatings.communication,
          },
          title: title.trim(),
          body: body.trim(),
          reviewerName: reviewerName.trim(),
          isAnonymous,
          reviewerCountry: reviewerCountry.trim(),
          reviewerEmail: reviewerEmail.trim(),
          verificationNote: verificationNote.trim() || undefined,
          agreedHonest: true,
          websiteHoneypot: honeypot,
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit review right now.");
        return;
      }

      setSubmittedId(data.id ?? "TCN-REV-PENDING");
    } catch {
      setErrorMsg("Network error while submitting your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-10 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          Submitted for human quality review
        </div>
        <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E]">
          Thank you — your review is in our moderation queue
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
          Reference ID:{" "}
          <strong className="font-mono text-[#0C1E2E] bg-stone-100 px-2 py-0.5 rounded">
            {submittedId}
          </strong>
        </p>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          Every review on Trekking Companies Nepal stays hidden until a quality rater checks it for
          authenticity, Nepal trek relevance, and policy compliance. Your email and optional booking
          note are kept strictly private and are never published.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          {effectiveCompanySlug && (
            <Link
              href={`/companies/${effectiveCompanySlug}/`}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              Back to {effectiveCompanyName}
            </Link>
          )}
          <Link
            href="/reviews/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-stone-300 text-[#0C1E2E] hover:bg-stone-50 text-sm font-semibold transition-colors min-h-[44px]"
          >
            Browse approved reviews
          </Link>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, title: "Select the trekking company", summary: effectiveCompanyName || "Required", done: step1Done },
    {
      num: 2,
      title: "Which trek & when did you go?",
      summary: effectiveRouteName ? `${effectiveRouteName} · ${MONTHS[tripMonth - 1]} ${tripYear}` : "Required",
      done: step2Done,
    },
    {
      num: 3,
      title: "Rate your experience",
      summary: overallRating ? `Overall: ${overallRating}/5` : "Required",
      done: step3Done,
    },
    {
      num: 4,
      title: "Write your trek story",
      summary: step4Done ? title.trim().slice(0, 42) : "Min. 40 characters",
      done: step4Done,
    },
    {
      num: 5,
      title: "About you & private check",
      summary: step5Done ? (isAnonymous ? "Anonymous" : reviewerName.trim()) : "Private email never shown",
      done: step5Done,
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Hidden honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="review-website-hp">Leave blank</label>
        <input
          id="review-website-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Stepper items */}
      {stepsMeta.map((step) => {
        const isOpen = openStep === step.num;
        return (
          <section
            key={step.num}
            className={`bg-white rounded-2xl border transition-colors shadow-[0_1px_2px_rgba(12,30,46,0.05)] ${
              isOpen ? "border-[#0D6E6E]" : "border-stone-200"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenStep(isOpen ? 0 : step.num)}
              aria-expanded={isOpen}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    step.done
                      ? "bg-emerald-600 text-white"
                      : isOpen
                        ? "bg-[#0C1E2E] text-white"
                        : "bg-stone-100 text-slate-600"
                  }`}
                >
                  {step.done ? "✓" : step.num}
                </span>
                <div className="min-w-0">
                  <div className="font-heading font-bold text-base text-[#0C1E2E]">{step.title}</div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{step.summary}</div>
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-stone-100 space-y-5">
                {/* STEP 1 */}
                {step.num === 1 && (
                  <div className="space-y-4">
                    {!manualCompanyMode ? (
                      <>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="company-search"
                            className="block text-sm font-semibold text-[#0C1E2E]"
                          >
                            Search {companies.length} listed trekking companies
                          </label>
                          <div className="relative">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              id="company-search"
                              type="text"
                              value={companyQuery}
                              onChange={(e) => setCompanyQuery(e.target.value)}
                              placeholder="Search company name or city..."
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                            />
                          </div>
                        </div>

                        {selectedCompany && (
                          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-teal-50 border border-teal-200 text-sm">
                            <div>
                              <span className="text-xs font-medium text-[#0D6E6E] block">
                                Selected operator
                              </span>
                              <strong className="text-[#0C1E2E]">{selectedCompany.brandName}</strong>
                              <span className="text-slate-600">
                                {" "}
                                · {selectedCompany.hqCity}, {selectedCompany.hqCountry}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedCompany(null)}
                              className="text-xs font-semibold text-[#0D6E6E] hover:underline shrink-0"
                            >
                              Change
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                          {filteredCompanies.map((c) => {
                            const active = selectedCompany?.slug === c.slug;
                            return (
                              <button
                                key={c.slug}
                                type="button"
                                onClick={() => {
                                  setSelectedCompany(c);
                                  setOpenStep(2);
                                }}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                                  active
                                    ? "border-[#0D6E6E] bg-teal-50"
                                    : "border-stone-200 hover:border-[#0D6E6E]/60 hover:bg-[#FAF8F5]"
                                }`}
                              >
                                <div className="font-semibold text-[#0C1E2E] truncate">
                                  {c.brandName}
                                </div>
                                <div className="text-xs text-slate-500 truncate">
                                  {c.hqCity}, {c.hqCountry}
                                </div>
                              </button>
                            );
                          })}
                          {filteredCompanies.length === 0 && (
                            <p className="text-sm text-slate-500 col-span-full py-3">
                              No matching operator found in our directory yet.
                            </p>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2">
                        <label
                          htmlFor="manual-company-name"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Enter the trekking company&rsquo;s name
                        </label>
                        <input
                          id="manual-company-name"
                          type="text"
                          value={manualCompanyName}
                          onChange={(e) => setManualCompanyName(e.target.value)}
                          placeholder="e.g., Example Alpine Treks Pvt. Ltd."
                          className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                        <p className="text-xs text-slate-500">
                          Want this company added as a full public profile too?{" "}
                          <Link href="/add-company/" className="text-[#0D6E6E] font-medium hover:underline">
                            Submit it via Add Your Company →
                          </Link>
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setManualCompanyMode(!manualCompanyMode);
                          if (!manualCompanyMode) setSelectedCompany(null);
                        }}
                        className="text-xs font-semibold text-[#0D6E6E] hover:underline"
                      >
                        {manualCompanyMode
                          ? "← Back to directory search"
                          : "Can't find your company? Add their name manually"}
                      </button>

                      <button
                        type="button"
                        disabled={!step1Done}
                        onClick={() => setOpenStep(2)}
                        className="px-4 py-2 rounded-xl bg-[#0C1E2E] disabled:bg-stone-300 text-white text-sm font-semibold min-h-[40px]"
                      >
                        Continue →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2 */}
                {step.num === 2 && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="trek-route"
                        className="block text-sm font-semibold text-[#0C1E2E]"
                      >
                        Which Nepal trek did you do?
                      </label>
                      <select
                        id="trek-route"
                        value={selectedRouteValue}
                        onChange={(e) => setSelectedRouteValue(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                      >
                        <option value="">Select a trek route...</option>
                        <optgroup label="Core benchmarked routes">
                          {routes.map((r) => (
                            <option key={r.slug} value={`canonical:${r.slug}`}>
                              {r.name} ({r.regionName})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Other popular Nepal treks">
                          {OTHER_NEPAL_TREKS.map((name) => (
                            <option key={name} value={`other:${name}`}>
                              {name}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    {selectedRouteValue === "other:Other Nepal trek" && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="custom-route"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Enter trek or peak name
                        </label>
                        <input
                          id="custom-route"
                          type="text"
                          value={customRouteName}
                          onChange={(e) => setCustomRouteName(e.target.value)}
                          placeholder="e.g., Khopra Ridge & Mohare Danda"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="trip-month"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Trip month
                        </label>
                        <select
                          id="trip-month"
                          value={tripMonth}
                          onChange={(e) => setTripMonth(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        >
                          {MONTHS.map((m, idx) => (
                            <option key={m} value={idx + 1}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="trip-year"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Trip year
                        </label>
                        <select
                          id="trip-year"
                          value={tripYear}
                          onChange={(e) => setTripYear(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        >
                          {YEARS.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="price-paid"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Price paid USD <span className="font-normal text-slate-500">(optional)</span>
                        </label>
                        <input
                          id="price-paid"
                          type="number"
                          min={100}
                          max={50000}
                          inputMode="numeric"
                          value={pricePaidUsd}
                          onChange={(e) => setPricePaidUsd(e.target.value)}
                          placeholder="e.g., 1450"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        disabled={!step2Done}
                        onClick={() => setOpenStep(3)}
                        className="px-4 py-2 rounded-xl bg-[#0C1E2E] disabled:bg-stone-300 text-white text-sm font-semibold min-h-[40px]"
                      >
                        Continue →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3 */}
                {step.num === 3 && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-xl bg-[#FAF8F5] border border-stone-200 space-y-2">
                      <div className="text-sm font-semibold text-[#0C1E2E]">
                        Overall rating <span className="text-[#C85A32]">*</span>
                      </div>
                      <StarPicker
                        label="Overall rating"
                        value={overallRating}
                        onChange={setOverallRating}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs font-semibold text-slate-500">
                        Detailed ratings (optional — mark N/A if you didn&rsquo;t experience it)
                      </div>
                      <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl bg-white">
                        {SUB_RATING_FIELDS.map((field) => {
                          const isNa = naFlags[field.key];
                          return (
                            <div
                              key={field.key}
                              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#0C1E2E]">
                                  {field.label}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5">{field.hint}</div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <StarPicker
                                  label={field.label}
                                  value={subRatings[field.key]}
                                  disabled={isNa}
                                  onChange={(n) =>
                                    setSubRatings((prev) => ({ ...prev, [field.key]: n }))
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNaFlags((prev) => ({
                                      ...prev,
                                      [field.key]: !prev[field.key],
                                    }))
                                  }
                                  aria-pressed={isNa}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                                    isNa
                                      ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                                      : "bg-white text-slate-600 border-stone-300 hover:bg-stone-50"
                                  }`}
                                >
                                  N/A
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        disabled={!step3Done}
                        onClick={() => setOpenStep(4)}
                        className="px-4 py-2 rounded-xl bg-[#0C1E2E] disabled:bg-stone-300 text-white text-sm font-semibold min-h-[40px]"
                      >
                        Continue →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4 */}
                {step.num === 4 && (
                  <div className="space-y-4">
                    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">
                        <strong>Write in your own words:</strong> Specific details (acclimatization
                        stops, what wasn&rsquo;t included in the quote, how your guide handled delays)
                        help other trekkers far more than generic praise. AI-generated reviews are
                        declined during quality review.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="review-title"
                        className="block text-sm font-semibold text-[#0C1E2E]"
                      >
                        Review headline <span className="text-[#C85A32]">*</span>
                      </label>
                      <input
                        id="review-title"
                        type="text"
                        maxLength={120}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Well-paced EBC trek with transparent Lukla delay handling"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="review-body"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Your trek experience <span className="text-[#C85A32]">*</span>
                        </label>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {body.trim().length} / 40 min characters
                        </span>
                      </div>
                      <textarea
                        id="review-body"
                        rows={6}
                        maxLength={4000}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        placeholder="What went well? Were there extra trail costs not mentioned upfront? How did the guide and porter support feel at altitude?"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                      />
                    </div>

                    <p className="text-xs text-slate-500">
                      Photo uploads are currently disabled while we launch text-based quality
                      moderation.
                    </p>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        disabled={!step4Done}
                        onClick={() => setOpenStep(5)}
                        className="px-4 py-2 rounded-xl bg-[#0C1E2E] disabled:bg-stone-300 text-white text-sm font-semibold min-h-[40px]"
                      >
                        Continue →
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 5 */}
                {step.num === 5 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="reviewer-name"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Your name or initials <span className="text-[#C85A32]">*</span>
                        </label>
                        <input
                          id="reviewer-name"
                          type="text"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder="e.g., Maya K."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="reviewer-country"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Country <span className="text-[#C85A32]">*</span>
                        </label>
                        <input
                          id="reviewer-country"
                          type="text"
                          value={reviewerCountry}
                          onChange={(e) => setReviewerCountry(e.target.value)}
                          placeholder="e.g., United Kingdom"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="mt-1 rounded border-stone-300 text-[#0D6E6E] focus:ring-[#0D6E6E]"
                      />
                      <span>
                        Post anonymously publicly (displays as{" "}
                        <strong>&ldquo;Anonymous trekker&rdquo;</strong> — our quality raters still
                        verify privately)
                      </span>
                    </label>

                    <div className="p-4 rounded-xl bg-[#FAF8F5] border border-stone-200 space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0C1E2E]">
                        <Lock className="w-4 h-4 text-[#0D6E6E]" />
                        Private verification details — never published on the site
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="reviewer-email"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Private email <span className="text-[#C85A32]">*</span>
                        </label>
                        <input
                          id="reviewer-email"
                          type="email"
                          value={reviewerEmail}
                          onChange={(e) => setReviewerEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="verification-note"
                          className="block text-sm font-semibold text-[#0C1E2E]"
                        >
                          Optional booking or permit note{" "}
                          <span className="font-normal text-slate-500">(helps earn Booking-Verified badge)</span>
                        </label>
                        <input
                          id="verification-note"
                          type="text"
                          maxLength={400}
                          value={verificationNote}
                          onChange={(e) => setVerificationNote(e.target.value)}
                          placeholder="e.g., Invoice # or guide name (kept private for moderation only)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedHonest}
                        onChange={(e) => setAgreedHonest(e.target.checked)}
                        className="mt-1 rounded border-stone-300 text-[#0D6E6E] focus:ring-[#0D6E6E]"
                      />
                      <span>
                        I confirm this review reflects my own genuine Nepal trek experience and
                        was not paid for or written on behalf of a competitor.
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
        >
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 max-w-md">
          <ShieldCheck className="w-4 h-4 text-[#0D6E6E] shrink-0 mt-0.5" />
          <span>
            Your review is saved as <strong>Pending</strong> and will only appear publicly after a
            TCN quality rater reviews and approves it.
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] disabled:bg-stone-300 text-white text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
        >
          {submitting ? "Submitting..." : "Submit review for moderation"}
        </button>
      </div>
    </form>
  );
}
