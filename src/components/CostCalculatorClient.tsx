"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Calculator, CheckCircle2 } from "lucide-react";
import { ROUTE_ALLOWANCES_2027 } from "@/lib/normalization/allowances";
import { calculateNormalizedAllIn } from "@/lib/normalization/calculateAllIn";
import type { InclusionMatrix, InclusionStatus } from "@/lib/validation/schemas";
import { formatUsd } from "@/lib/utils";

export interface RouteBenchmarkStat {
  routeSlug: string;
  routeName: string;
  sampleSize: number;
  minNormalizedUsd: number;
  avgNormalizedUsd: number;
  maxNormalizedUsd: number;
  localAvgUsd: number | null;
  intlAvgUsd: number | null;
}

const TOGGLE_ITEMS: Array<{ key: keyof InclusionMatrix; label: string; routeOnly?: string[] }> = [
  { key: "domestic_flights", label: "Domestic flights (round-trip)" },
  {
    key: "ramechhap_transfer",
    label: "Ramechhap / Manthali transfer",
    routeOnly: ["everest-base-camp"],
  },
  { key: "permits", label: "Park / Conservation / RAP permits" },
  { key: "trail_meals", label: "All trail meals (B/L/D)" },
  { key: "kathmandu_hotel", label: "Pre/post-trek city hotel nights" },
  { key: "airport_transfers", label: "Airport pickup & drop-off" },
  { key: "licensed_guide", label: "Government-licensed guide" },
  { key: "porter_support", label: "Porter support" },
  { key: "trail_extras", label: "Trail extras (showers, Wi-Fi, charging)" },
  { key: "customary_tips", label: "Customary guide & porter tips" },
];

const DEFAULT_DURATION: Record<string, { days: number; rest: number; quote: number }> = {
  "everest-base-camp": { days: 14, rest: 2, quote: 1450 },
  "annapurna-base-camp": { days: 10, rest: 0, quote: 750 },
  "annapurna-circuit": { days: 14, rest: 1, quote: 1050 },
  "manaslu-circuit": { days: 15, rest: 1, quote: 1500 },
  "langtang-valley": { days: 8, rest: 0, quote: 700 },
  "upper-mustang": { days: 14, rest: 1, quote: 2050 },
  "kanchenjunga": { days: 21, rest: 2, quote: 2250 },
};

const INITIAL_INCLUSIONS: InclusionMatrix = {
  domestic_flights: "included",
  ramechhap_transfer: "included",
  weather_delay_coverage: "not_documented",
  permits: "included",
  trail_meals: "included",
  kathmandu_hotel: "included",
  airport_transfers: "included",
  licensed_guide: "included",
  porter_support: "included",
  staff_insurance: "not_documented",
  gear_loan: "not_documented",
  drinking_water: "excluded",
  trail_extras: "excluded",
  customary_tips: "excluded",
};

export function CostCalculatorClient({
  routeStats,
}: {
  routeStats: RouteBenchmarkStat[];
}) {
  const [routeSlug, setRouteSlug] = useState("everest-base-camp");
  const [nationality, setNationality] = useState<"intl" | "saarc">("intl");
  const [quoteUsd, setQuoteUsd] = useState<number>(DEFAULT_DURATION["everest-base-camp"].quote);
  const [durationDays, setDurationDays] = useState<number>(
    DEFAULT_DURATION["everest-base-camp"].days
  );
  const [restDays, setRestDays] = useState<number>(DEFAULT_DURATION["everest-base-camp"].rest);
  const [inclusions, setInclusions] = useState<InclusionMatrix>(INITIAL_INCLUSIONS);

  const handleRouteChange = (nextSlug: string) => {
    setRouteSlug(nextSlug);
    const defaults = DEFAULT_DURATION[nextSlug];
    if (defaults) {
      setDurationDays(defaults.days);
      setRestDays(defaults.rest);
      setQuoteUsd(defaults.quote);
    }
  };

  const setInclusionStatus = (key: keyof InclusionMatrix, status: InclusionStatus) => {
    setInclusions((prev) => ({ ...prev, [key]: status }));
  };

  const baseAllowance = ROUTE_ALLOWANCES_2027[routeSlug];
  const stat = routeStats.find((s) => s.routeSlug === routeSlug) ?? null;

  const result = useMemo(() => {
    const safeQuote = Number.isFinite(quoteUsd) && quoteUsd >= 0 ? Math.round(quoteUsd) : 0;
    const safeDays = Math.max(
      3,
      Math.min(30, Number.isFinite(durationDays) ? Math.round(durationDays) : 14)
    );
    const safeRest = Math.max(0, Math.min(10, Number.isFinite(restDays) ? Math.round(restDays) : 0));

    const effectiveAllowance =
      nationality === "saarc"
        ? { ...baseAllowance, intlPermitUsd: baseAllowance.saarcPermitUsd }
        : baseAllowance;

    return calculateNormalizedAllIn(
      {
        routeSlug,
        advertisedPriceUsd: safeQuote,
        durationDays: safeDays,
        acclimatizationDays: safeRest,
        inclusions,
      },
      effectiveAllowance
    );
  }, [baseAllowance, durationDays, inclusions, nationality, quoteUsd, restDays, routeSlug]);

  const activeToggles = TOGGLE_ITEMS.filter(
    (item) => !item.routeOnly || item.routeOnly.includes(routeSlug)
  );

  const totalForShare = Math.max(1, result.normalizedAllInUsd);
  const baseSharePct = Math.round((result.advertisedPriceUsd / totalForShare) * 100);
  const extraSharePct = Math.max(0, 100 - baseSharePct);

  const barMax = Math.max(
    result.normalizedAllInUsd * 1.1,
    stat?.maxNormalizedUsd ?? 0,
    1000
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Inputs */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="calc-route"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Trekking route
            </label>
            <select
              id="calc-route"
              value={routeSlug}
              onChange={(e) => handleRouteChange(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              {routeStats.map((s) => (
                <option key={s.routeSlug} value={s.routeSlug}>
                  {s.routeName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="calc-nationality"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Permit nationality
            </label>
            <select
              id="calc-nationality"
              value={nationality}
              onChange={(e) => setNationality(e.target.value as "intl" | "saarc")}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              <option value="intl">International (non-SAARC)</option>
              <option value="saarc">SAARC national</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="calc-quote"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Advertised quote (USD)
            </label>
            <input
              id="calc-quote"
              type="number"
              min={0}
              max={25000}
              step={25}
              value={quoteUsd}
              onChange={(e) => setQuoteUsd(Number(e.target.value))}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white tabular-nums min-h-[44px] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="calc-days"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Total days
            </label>
            <input
              id="calc-days"
              type="number"
              min={3}
              max={30}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white tabular-nums min-h-[44px] transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="calc-rest"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Acclimatization rest days
            </label>
            <input
              id="calc-rest"
              type="number"
              min={0}
              max={10}
              value={restDays}
              onChange={(e) => setRestDays(Number(e.target.value))}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white tabular-nums min-h-[44px] transition-colors"
            />
          </div>
        </div>

        {/* Plain-English acclimatization status banner */}
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
            result.wmsAcclimatizationAligned
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          {result.wmsAcclimatizationAligned ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          )}
          <span>
            <strong>
              {result.wmsAcclimatizationAligned
                ? "Recommended pacing met"
                : "Faster than recommended"}
            </strong>{" "}
            — Standard guidance for {stat?.routeName ?? routeSlug}: at least{" "}
            {baseAllowance.wmsMinDays} days and {baseAllowance.wmsMinRestDays} acclimatization rest
            day{baseAllowance.wmsMinRestDays === 1 ? "" : "s"}.
          </span>
        </div>

        {/* 3-way inclusion toggles */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
              What does your quote include?
            </h2>
            <span className="text-xs text-stone-500">
              Excluded or unlisted items add 2027 standard costs
            </span>
          </div>

          <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
            {activeToggles.map((item) => {
              const current = inclusions[item.key];
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-white text-sm"
                >
                  <span className="text-[#0C1E2E] font-medium text-xs sm:text-sm">
                    {item.label}
                  </span>
                  <div className="inline-flex rounded-full border border-stone-200 p-0.5 bg-[#FAF8F5] text-xs font-semibold">
                    {(
                      [
                        { id: "included", label: "Included" },
                        { id: "excluded", label: "Excluded" },
                        { id: "not_documented", label: "Not listed" },
                      ] as const
                    ).map((opt) => {
                      const active = current === opt.id;
                      const activeClass =
                        opt.id === "included"
                          ? "bg-emerald-700 text-white"
                          : opt.id === "excluded"
                            ? "bg-[#C85A32] text-white"
                            : "bg-[#0C1E2E] text-white";
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setInclusionStatus(item.key, opt.id)}
                          aria-pressed={active}
                          className={`px-3 py-1 rounded-full transition-colors ${
                            active ? activeClass : "text-stone-600 hover:text-[#0C1E2E]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Sticky summary & market benchmark */}
      <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-[84px]">
        <div className="bg-[#0C1E2E] text-white rounded-2xl p-6 shadow-[0_6px_20px_rgba(12,30,46,0.14)] space-y-5">
          <div className="flex items-center justify-between text-xs text-teal-200">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Estimated total breakdown
            </span>
            <span className="text-slate-300">2027 rates</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-300">Advertised quote</div>
              <div className="font-heading font-bold text-2xl sm:text-3xl tabular-nums mt-0.5 text-white">
                {formatUsd(result.advertisedPriceUsd)}
              </div>
            </div>
            <div>
              <div className="text-xs text-teal-200">Estimated all-in</div>
              <div className="font-heading font-bold text-2xl sm:text-3xl tabular-nums mt-0.5 text-teal-300">
                ~{formatUsd(result.normalizedAllInUsd)}
              </div>
            </div>
          </div>

          {/* Proportion bar */}
          <div className="space-y-2">
            <div className="h-3 w-full rounded-full bg-white/15 overflow-hidden flex">
              <div
                className="h-full bg-[#FAF8F5] transition-all"
                style={{ width: `${baseSharePct}%` }}
              />
              {extraSharePct > 0 && (
                <div
                  className="h-full bg-[#C85A32] transition-all"
                  style={{ width: `${extraSharePct}%` }}
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#FAF8F5]" aria-hidden="true" />
                Base quote ({baseSharePct}%)
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold bg-[#C85A32]/25 text-orange-200 border border-[#C85A32]/50 tabular-nums">
                +{formatUsd(result.gapUsd)} typical extras
              </span>
            </div>
          </div>

          {nationality === "saarc" && result.saarcPermitDiffUsd > 0 && (
            <p className="text-xs text-teal-100 bg-white/10 rounded-xl px-3.5 py-2.5">
              SAARC permit fee applied (−{formatUsd(result.saarcPermitDiffUsd)} versus international
              permit baseline).
            </p>
          )}

          <div className="space-y-1.5 border-t border-white/15 pt-4 text-xs">
            <div className="font-semibold text-slate-300 mb-2">Added baseline items</div>
            {result.lineItems.filter((li) => li.addedUsd > 0).length === 0 ? (
              <p className="text-teal-200">No extras added — all tracked items marked Included.</p>
            ) : (
              result.lineItems
                .filter((li) => li.addedUsd > 0)
                .map((li) => (
                  <div key={li.key} className="flex items-center justify-between gap-2">
                    <span className="text-slate-200">{li.label}</span>
                    <span className="tabular-nums font-semibold text-orange-200 shrink-0">
                      +{formatUsd(li.addedUsd)}
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>

        {stat && stat.sampleSize > 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading font-bold text-sm text-[#0C1E2E]">
                vs. {stat.routeName} published prices
              </h3>
              <span className="text-xs font-medium text-stone-500 tabular-nums">
                n={stat.sampleSize}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-stone-700 font-medium">Your estimated total</span>
                  <span className="font-bold text-[#0D6E6E] tabular-nums">
                    ~{formatUsd(result.normalizedAllInUsd)}
                  </span>
                </div>
                <div className="h-2.5 bg-stone-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0D6E6E] rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (result.normalizedAllInUsd / barMax) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-stone-600">Published average</span>
                  <span className="font-semibold text-[#0C1E2E] tabular-nums">
                    ~{formatUsd(stat.avgNormalizedUsd)}
                  </span>
                </div>
                <div className="h-2.5 bg-stone-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0C1E2E] rounded-full"
                    style={{ width: `${Math.min(100, (stat.avgNormalizedUsd / barMax) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between text-xs text-stone-500 pt-2 border-t border-stone-100 tabular-nums">
              <span>Lowest: ~{formatUsd(stat.minNormalizedUsd)}</span>
              <span>Highest: ~{formatUsd(stat.maxNormalizedUsd)}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Link
                href={`/best/${routeSlug}/`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E] hover:underline"
              >
                Browse {stat.routeName} operators
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/compare/"
                className="text-xs font-semibold text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline"
              >
                Compare side by side →
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
