"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Compass, Scale } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { CompareToggleButton } from "./CompareToggleButton";
import { useCompare } from "./CompareContext";
import type { CompanyRecord, EpistemicState } from "@/lib/validation/schemas";
import { formatUsd } from "@/lib/utils";

type BudgetTier = CompanyRecord["budgetTier"];
type OperatorRole = CompanyRecord["operatorRole"];

export interface FinderOperator {
  slug: string;
  brandName: string;
  operatorRole: OperatorRole;
  roleLabel: string;
  hqCity: string;
  countryLabel: string;
  budgetTier: BudgetTier;
  budgetLabel: string;
  lodgeTier: string;
  womenLed: boolean;
  femaleGuideStatus: EpistemicState;
  privateAvailable: boolean;
  smallGroupAvailable: boolean;
  pricingTransparency: CompanyRecord["pricingTransparency"];
  pricingLabel: string;
  completenessPct: number;
  routeSlugs: string[];
  verifiedCredentialLabels: string[];
  routeNormalizedUsd: Record<string, number>;
}

const ROUTES = [
  { slug: "any", label: "Not decided yet" },
  { slug: "everest-base-camp", label: "Everest Base Camp" },
  { slug: "annapurna-base-camp", label: "Annapurna Base Camp" },
  { slug: "annapurna-circuit", label: "Annapurna Circuit" },
  { slug: "manaslu-circuit", label: "Manaslu Circuit" },
  { slug: "langtang-valley", label: "Langtang Valley" },
  { slug: "upper-mustang", label: "Upper Mustang" },
  { slug: "kanchenjunga", label: "Kanchenjunga" },
];

export function CompanyFinderClient({ operators }: { operators: FinderOperator[] }) {
  const { items, compareHref } = useCompare();

  const [routeSlug, setRouteSlug] = useState("any");
  const [budget, setBudget] = useState<"any" | "budget" | "mid_range" | "premium_luxury">("any");
  const [ownership, setOwnership] = useState<"any" | "direct_nepal_operator" | "international">(
    "any"
  );
  const [style, setStyle] = useState<"any" | "private" | "small_group">("any");
  const [womenOnly, setWomenOnly] = useState(false);
  const [pokharaOnly, setPokharaOnly] = useState(false);
  const [publishedOnly, setPublishedOnly] = useState(false);

  const resetAll = () => {
    setRouteSlug("any");
    setBudget("any");
    setOwnership("any");
    setStyle("any");
    setWomenOnly(false);
    setPokharaOnly(false);
    setPublishedOnly(false);
  };

  const results = useMemo(() => {
    const matches: Array<{
      op: FinderOperator;
      score: number;
      displayPrice: number | null;
      reasons: string[];
      note: string | null;
    }> = [];

    for (const op of operators) {
      if (routeSlug !== "any" && !op.routeSlugs.includes(routeSlug)) continue;
      if (budget === "budget" && op.budgetTier !== "budget") continue;
      if (budget === "mid_range" && op.budgetTier !== "mid_range") continue;
      if (
        budget === "premium_luxury" &&
        op.budgetTier !== "premium" &&
        op.budgetTier !== "luxury"
      ) {
        continue;
      }
      if (ownership === "direct_nepal_operator" && op.operatorRole !== "direct_nepal_operator") {
        continue;
      }
      if (ownership === "international" && op.operatorRole === "direct_nepal_operator") {
        continue;
      }
      if (style === "private" && !op.privateAvailable) continue;
      if (style === "small_group" && !op.smallGroupAvailable) continue;
      if (womenOnly && !op.womenLed && op.femaleGuideStatus !== "verified") continue;
      if (pokharaOnly && op.hqCity.toLowerCase() !== "pokhara") continue;
      if (publishedOnly && op.pricingTransparency === "quote_only") continue;

      let score = op.completenessPct;
      const reasons: string[] = [];

      const routePrice =
        routeSlug !== "any"
          ? op.routeNormalizedUsd[routeSlug] ?? null
          : op.routeNormalizedUsd["everest-base-camp"] ??
            Object.values(op.routeNormalizedUsd)[0] ??
            null;

      if (routeSlug !== "any") {
        if (op.routeNormalizedUsd[routeSlug]) {
          score += 20;
          reasons.push(
            `Published package estimate (~${formatUsd(op.routeNormalizedUsd[routeSlug])} all-in)`
          );
        } else {
          reasons.push(
            `Operates ${routeSlug.replace(/-/g, " ")} (custom quote pricing)`
          );
        }
      }

      if (op.verifiedCredentialLabels.length > 0) {
        score += op.verifiedCredentialLabels.length * 8;
        reasons.push(`Verified on public record: ${op.verifiedCredentialLabels.slice(0, 2).join(", ")}`);
      }

      if (op.womenLed) {
        reasons.push("Women-led Nepal trekking specialist");
      } else if (op.femaleGuideStatus === "verified") {
        reasons.push("Verified female guide availability");
      }

      if (op.hqCity.toLowerCase() === "pokhara") {
        reasons.push("Pokhara-based regional trailhead operator");
      }

      if (op.pricingTransparency !== "quote_only") {
        score += 10;
        if (!reasons.some((r) => r.includes("Published"))) {
          reasons.push(`Pricing publication: ${op.pricingLabel}`);
        }
      }

      if (op.operatorRole === "direct_nepal_operator" && reasons.length < 3) {
        reasons.push(`Nepal-based operator (${op.hqCity})`);
      } else if (op.operatorRole !== "direct_nepal_operator" && reasons.length < 3) {
        reasons.push(`${op.roleLabel} — ${op.countryLabel}`);
      }

      const note =
        op.pricingTransparency === "quote_only"
          ? "Custom quote-only pricing — ask for an itemized USD breakdown before booking."
          : op.verifiedCredentialLabels.length === 0
            ? "Affiliations currently self-reported or not yet matched on public registries."
            : null;

      matches.push({ op, score, displayPrice: routePrice, reasons: reasons.slice(0, 3), note });
    }

    return matches.sort((a, b) => b.score - a.score || a.op.brandName.localeCompare(b.op.brandName));
  }, [budget, operators, ownership, pokharaOnly, publishedOnly, routeSlug, style, womenOnly]);

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="finder-route"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Preferred trek
            </label>
            <select
              id="finder-route"
              value={routeSlug}
              onChange={(e) => setRouteSlug(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              {ROUTES.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-budget"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Budget range
            </label>
            <select
              id="finder-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value as typeof budget)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              <option value="any">Any budget</option>
              <option value="budget">Budget</option>
              <option value="mid_range">Mid-range</option>
              <option value="premium_luxury">Premium / luxury</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-ownership"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Operator type
            </label>
            <select
              id="finder-ownership"
              value={ownership}
              onChange={(e) => setOwnership(e.target.value as typeof ownership)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              <option value="any">Any operator type</option>
              <option value="direct_nepal_operator">Nepal-based operator</option>
              <option value="international">International operator</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="finder-style"
              className="block text-xs font-semibold text-stone-700 mb-1.5"
            >
              Travel style
            </label>
            <select
              id="finder-style"
              value={style}
              onChange={(e) => setStyle(e.target.value as typeof style)}
              className="w-full border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] bg-[#FAF8F5] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
            >
              <option value="any">Any style</option>
              <option value="private">Private trek</option>
              <option value="small_group">Small group</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Women-led / female guides", state: womenOnly, set: setWomenOnly },
              { label: "Pokhara-based", state: pokharaOnly, set: setPokharaOnly },
              { label: "Published prices only", state: publishedOnly, set: setPublishedOnly },
            ].map((pref) => (
              <button
                key={pref.label}
                type="button"
                aria-pressed={pref.state}
                onClick={() => pref.set(!pref.state)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  pref.state
                    ? "bg-[#0D6E6E] text-white border-[#0D6E6E]"
                    : "bg-[#FAF8F5] text-stone-700 border-stone-200 hover:border-[#0D6E6E]"
                }`}
              >
                {pref.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="font-medium text-stone-600 tabular-nums">
              {results.length} matching operator{results.length === 1 ? "" : "s"}
            </span>
            {items.length > 0 && (
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1 font-semibold text-[#0D6E6E] hover:underline"
              >
                <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                Compare ({items.length})
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-3">
          <Compass className="w-8 h-8 text-stone-400 mx-auto" aria-hidden="true" />
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            No exact match for that filter combination
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Try relaxing one constraint (for example, allowing custom quote-only pricing or setting
            budget range to Any).
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors"
            >
              Reset all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map(({ op, displayPrice, reasons, note }) => (
            <article
              key={op.slug}
              className="bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E]/60 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <CompanyLogo slug={op.slug} name={op.brandName} size={44} />
                    <div className="space-y-1 min-w-0">
                      <Link
                        href={`/companies/${op.slug}/`}
                        className="font-heading font-bold text-base sm:text-lg text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline block truncate"
                      >
                        {op.brandName}
                      </Link>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FAF8F5] text-stone-700 border border-stone-200">
                          {op.roleLabel}
                        </span>
                        <span className="text-xs text-stone-500">
                          {op.hqCity} · {op.budgetLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {displayPrice !== null ? (
                      <>
                        <div className="font-heading font-bold text-base text-[#0C1E2E] tabular-nums">
                          ~{formatUsd(displayPrice)}
                        </div>
                        <div className="text-[11px] text-stone-500">est. all-in</div>
                      </>
                    ) : (
                      <span className="text-xs font-medium text-stone-500">
                        Prices on request
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#0D6E6E]">Why it matches</div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700">
                    {reasons.map((reason) => (
                      <li key={reason} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {note && (
                  <p className="text-xs text-stone-600 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2 leading-relaxed">
                    {note}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
                <Link
                  href={`/companies/${op.slug}/`}
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0D6E6E] hover:underline"
                >
                  View profile
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <CompareToggleButton
                  slug={op.slug}
                  brandName={op.brandName}
                  operatorRole={op.operatorRole}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
