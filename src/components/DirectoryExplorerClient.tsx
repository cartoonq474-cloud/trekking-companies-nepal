"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { CompareToggleButton } from "./CompareToggleButton";
import {
  DEFAULT_DIRECTORY_FILTERS,
  DIRECTORY_ROUTE_MAP,
  filterDirectoryCompanies,
  formatBudgetLabel,
  type DirectoryCompanyItem,
  type DirectoryFilterState,
  type DirectoryRouteCount,
} from "@/lib/data/directory";
import { formatUsd } from "@/lib/utils";

const ROLE_LABELS: Record<string, string> = {
  direct_nepal_operator: "Nepal-based operator",
  intl_own_nepal_ops: "International (own Nepal team)",
  intl_reseller_dmc: "International brand (local partner)",
};

export function DirectoryExplorerClient({
  companies,
  routeCounts,
  initialQuery = "",
  initialRoute = "",
}: {
  companies: DirectoryCompanyItem[];
  routeCounts: DirectoryRouteCount[];
  initialQuery?: string;
  initialRoute?: string;
}) {
  const [filters, setFilters] = useState<DirectoryFilterState>({
    ...DEFAULT_DIRECTORY_FILTERS,
    q: initialQuery,
    route: initialRoute,
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const matches = useMemo(
    () => filterDirectoryCompanies(companies, filters),
    [companies, filters]
  );

  const relaxSuggestion = useMemo(() => {
    if (matches.length > 0) return null;
    const candidates: Array<{ label: string; patch: Partial<DirectoryFilterState> }> = [];
    if (filters.luxuryLodge) {
      candidates.push({ label: "Luxury mountain lodges", patch: { luxuryLodge: false } });
    }
    if (filters.womenOnly) {
      candidates.push({ label: "Women-led or female guides", patch: { womenOnly: false } });
    }
    if (filters.taanVerified) {
      candidates.push({ label: "TAAN verified", patch: { taanVerified: false } });
    }
    if (filters.privateOnly) {
      candidates.push({ label: "Private trips available", patch: { privateOnly: false } });
    }
    if (filters.pricing) {
      candidates.push({
        label: filters.pricing === "priced" ? "Published prices only" : "Prices on request",
        patch: { pricing: "" },
      });
    }
    if (filters.budget) {
      candidates.push({
        label: `Budget: ${formatBudgetLabel(filters.budget)}`,
        patch: { budget: "" },
      });
    }
    if (filters.role) {
      candidates.push({
        label: ROLE_LABELS[filters.role] ?? "Operator type",
        patch: { role: "" },
      });
    }
    if (filters.route) {
      candidates.push({
        label: DIRECTORY_ROUTE_MAP[filters.route]?.label ?? filters.route,
        patch: { route: "" },
      });
    }
    if (filters.q.trim()) {
      candidates.push({ label: `"${filters.q.trim()}"`, patch: { q: "" } });
    }
    return candidates[0] ?? null;
  }, [matches.length, filters]);

  const activeChips = useMemo(() => {
    const chips: Array<{ label: string; onRemove: () => void }> = [];
    if (filters.route) {
      chips.push({
        label: `Route: ${DIRECTORY_ROUTE_MAP[filters.route]?.label ?? filters.route}`,
        onRemove: () => setFilters((f) => ({ ...f, route: "" })),
      });
    }
    if (filters.role) {
      chips.push({
        label: ROLE_LABELS[filters.role] ?? filters.role,
        onRemove: () => setFilters((f) => ({ ...f, role: "" })),
      });
    }
    if (filters.budget) {
      chips.push({
        label: `Budget: ${formatBudgetLabel(filters.budget)}`,
        onRemove: () => setFilters((f) => ({ ...f, budget: "" })),
      });
    }
    if (filters.pricing === "priced") {
      chips.push({
        label: "Published prices only",
        onRemove: () => setFilters((f) => ({ ...f, pricing: "" })),
      });
    } else if (filters.pricing === "quote_only") {
      chips.push({
        label: "Prices on request",
        onRemove: () => setFilters((f) => ({ ...f, pricing: "" })),
      });
    }
    if (filters.taanVerified) {
      chips.push({
        label: "TAAN verified",
        onRemove: () => setFilters((f) => ({ ...f, taanVerified: false })),
      });
    }
    if (filters.womenOnly) {
      chips.push({
        label: "Women-led or female guides",
        onRemove: () => setFilters((f) => ({ ...f, womenOnly: false })),
      });
    }
    if (filters.luxuryLodge) {
      chips.push({
        label: "Luxury mountain lodges",
        onRemove: () => setFilters((f) => ({ ...f, luxuryLodge: false })),
      });
    }
    if (filters.privateOnly) {
      chips.push({
        label: "Private trips available",
        onRemove: () => setFilters((f) => ({ ...f, privateOnly: false })),
      });
    }
    return chips;
  }, [filters]);

  const FilterControls = (
    <div className="space-y-5 text-sm">
      <div>
        <label
          htmlFor="filter-role"
          className="block text-xs font-semibold text-[#0C1E2E] mb-1.5"
        >
          Operator type
        </label>
        <select
          id="filter-role"
          value={filters.role}
          onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))}
          className="w-full border border-stone-200 rounded-xl px-3 py-2 bg-[#FAF8F5] focus:bg-white focus:border-[#0D6E6E] focus:outline-none text-slate-800 min-h-[42px]"
        >
          <option value="">All operator types</option>
          <option value="direct_nepal_operator">Nepal-based operator</option>
          <option value="intl_own_nepal_ops">International (own Nepal team)</option>
          <option value="intl_reseller_dmc">International brand (local partner)</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-budget"
          className="block text-xs font-semibold text-[#0C1E2E] mb-1.5"
        >
          Budget tier
        </label>
        <select
          id="filter-budget"
          value={filters.budget}
          onChange={(e) => setFilters((f) => ({ ...f, budget: e.target.value }))}
          className="w-full border border-stone-200 rounded-xl px-3 py-2 bg-[#FAF8F5] focus:bg-white focus:border-[#0D6E6E] focus:outline-none text-slate-800 min-h-[42px]"
        >
          <option value="">All budgets</option>
          <option value="budget">Budget</option>
          <option value="mid_range">Mid-range</option>
          <option value="premium">Premium</option>
          <option value="luxury">Luxury</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-pricing"
          className="block text-xs font-semibold text-[#0C1E2E] mb-1.5"
        >
          Pricing
        </label>
        <select
          id="filter-pricing"
          value={filters.pricing}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              pricing: e.target.value as DirectoryFilterState["pricing"],
            }))
          }
          className="w-full border border-stone-200 rounded-xl px-3 py-2 bg-[#FAF8F5] focus:bg-white focus:border-[#0D6E6E] focus:outline-none text-slate-800 min-h-[42px]"
        >
          <option value="">All pricing styles</option>
          <option value="priced">Published prices only</option>
          <option value="quote_only">Prices on request</option>
        </select>
      </div>

      <div className="space-y-2.5 pt-4 border-t border-stone-100">
        <span className="block text-xs font-semibold text-[#0C1E2E]">
          Verified records &amp; options
        </span>
        <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 min-h-[34px]">
          <input
            type="checkbox"
            checked={filters.taanVerified}
            onChange={(e) => setFilters((f) => ({ ...f, taanVerified: e.target.checked }))}
            className="w-4 h-4 rounded accent-[#0D6E6E]"
          />
          <span>TAAN verified</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 min-h-[34px]">
          <input
            type="checkbox"
            checked={filters.womenOnly}
            onChange={(e) => setFilters((f) => ({ ...f, womenOnly: e.target.checked }))}
            className="w-4 h-4 rounded accent-[#0D6E6E]"
          />
          <span>Women-led or female guides</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 min-h-[34px]">
          <input
            type="checkbox"
            checked={filters.luxuryLodge}
            onChange={(e) => setFilters((f) => ({ ...f, luxuryLodge: e.target.checked }))}
            className="w-4 h-4 rounded accent-[#0D6E6E]"
          />
          <span>Luxury mountain lodges</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer text-slate-700 min-h-[34px]">
          <input
            type="checkbox"
            checked={filters.privateOnly}
            onChange={(e) => setFilters((f) => ({ ...f, privateOnly: e.target.checked }))}
            className="w-4 h-4 rounded accent-[#0D6E6E]"
          />
          <span>Private trips available</span>
        </label>
      </div>

      <button
        type="button"
        onClick={() => setFilters(DEFAULT_DIRECTORY_FILTERS)}
        className="w-full text-xs font-semibold text-[#0D6E6E] hover:underline py-2"
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Route count chips */}
      <div
        role="group"
        aria-label="Filter by trekking route"
        className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1 whitespace-nowrap"
      >
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, route: "" }))}
          aria-pressed={filters.route === ""}
          className={
            filters.route === ""
              ? "px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#0C1E2E] text-white border border-[#0C1E2E] transition-colors shrink-0 tabular-nums"
              : "px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-white text-[#0C1E2E] border border-stone-200 hover:border-[#0D6E6E] transition-colors shrink-0 tabular-nums"
          }
        >
          All routes ({companies.length})
        </button>
        {routeCounts.map((rc) => {
          const active = filters.route === rc.slug;
          return (
            <button
              key={rc.slug}
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, route: active ? "" : rc.slug }))
              }
              aria-pressed={active}
              className={
                active
                  ? "px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#0C1E2E] text-white border border-[#0C1E2E] transition-colors shrink-0 tabular-nums"
                  : "px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-white text-[#0C1E2E] border border-stone-200 hover:border-[#0D6E6E] transition-colors shrink-0 tabular-nums"
              }
            >
              {rc.label} ({rc.count})
            </button>
          );
        })}
      </div>

      {/* Search + Sort Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 rounded-2xl p-4 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            placeholder="Search by company name or city..."
            aria-label="Search by company name or city"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F5] border border-stone-200 rounded-full focus:bg-white focus:border-[#0D6E6E] focus:outline-none text-[#0C1E2E] placeholder:text-slate-500 min-h-[42px]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-200 bg-white text-sm font-semibold text-[#0C1E2E] hover:border-[#0D6E6E] min-h-[42px]"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
            <span>Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ""}</span>
          </button>

          <select
            aria-label="Sort companies"
            value={filters.sort}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                sort: e.target.value as DirectoryFilterState["sort"],
              }))
            }
            className="text-sm border border-stone-200 rounded-full px-4 py-2 bg-white text-[#0C1E2E] focus:border-[#0D6E6E] focus:outline-none min-h-[42px]"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price_asc">Sort: Lowest estimated cost</option>
            <option value="founded_asc">Sort: Oldest founded</option>
            <option value="name_asc">Sort: Name A–Z</option>
          </select>
        </div>
      </div>

      {/* Count + active filter chips */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-xs font-medium text-slate-600 tabular-nums mr-1">
          Showing {matches.length} of {companies.length} companies
        </span>
        {activeChips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={chip.onRemove}
            className="inline-flex items-center gap-1 bg-teal-50 text-[#0D6E6E] border border-teal-200 text-xs font-medium px-2.5 py-1 rounded-full hover:bg-teal-100 transition-colors"
          >
            <span>{chip.label}</span>
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        ))}
        {activeChips.length > 1 && (
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_DIRECTORY_FILTERS)}
            className="text-xs font-semibold text-slate-500 hover:text-[#0C1E2E] underline ml-1"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Main 2-column directory layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
        <aside className="hidden lg:block bg-white border border-stone-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] sticky top-[88px]">
          <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#0C1E2E] mb-4">
            <Filter className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
            Filter companies
          </div>
          {FilterControls}
        </aside>

        <div className="min-w-0">
          {matches.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
              <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
                No companies match all active filters
              </h2>
              <p className="text-sm text-slate-600">
                Try removing one filter to see more matching operators.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                {relaxSuggestion && (
                  <button
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, ...relaxSuggestion.patch }))}
                    className="bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-xl min-h-[42px]"
                  >
                    Remove &ldquo;{relaxSuggestion.label}&rdquo; filter
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_DIRECTORY_FILTERS)}
                  className="border border-stone-300 text-[#0C1E2E] hover:border-[#0D6E6E] text-sm font-semibold px-4 py-2.5 rounded-xl min-h-[42px]"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((company) => {
                const verifiedLabels = company.verifiedCredentialLabels.slice(0, 3);
                const metaParts = [
                  `${company.hqCity}, ${company.countryLabel}`,
                  company.foundedYear ? `Est. ${company.foundedYear}` : null,
                ].filter(Boolean);
                const barScale = company.allInUsd ? Math.max(company.allInUsd, 1) : 1;
                const basePct =
                  company.advertisedUsd !== null ? (company.advertisedUsd / barScale) * 100 : 0;
                const addPct =
                  company.addedUsd !== null ? (company.addedUsd / barScale) * 100 : 0;

                return (
                  <article
                    key={company.slug}
                    className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-[0_6px_18px_rgba(12,30,46,0.08)] hover:border-[#0D6E6E]/40 transition-all"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      {/* Identity & credentials */}
                      <div className="md:col-span-5 space-y-3 min-w-0">
                        <div className="flex items-start gap-3.5">
                          <CompanyLogo
                            slug={company.slug}
                            name={company.brandName}
                            size={52}
                          />
                          <div className="min-w-0">
                            <h2 className="font-heading font-bold text-lg text-[#0C1E2E] leading-snug">
                              <Link
                                href={`/companies/${company.slug}/`}
                                className="hover:text-[#0D6E6E] hover:underline"
                              >
                                {company.brandName}
                              </Link>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                              {metaParts.join(" · ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-[#0C1E2E] border border-stone-200">
                            {company.roleLabel}
                          </span>
                          {company.womenLed && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-[#0D6E6E] border border-teal-200">
                              Women-led
                            </span>
                          )}
                          {verifiedLabels.length > 0 ? (
                            verifiedLabels.map((label) => (
                              <span
                                key={label}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-[#059669] border border-emerald-200"
                              >
                                {label} verified
                              </span>
                            ))
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-50 text-slate-600 border border-stone-200">
                              Registrations self-reported
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 tabular-nums">
                          {company.groupSizeLabel} · {company.lodgeLabel} · {company.budgetLabel}
                        </p>
                      </div>

                      {/* Highlights, routes & completeness bar */}
                      <div className="md:col-span-4 space-y-3 min-w-0">
                        <p className="text-sm text-slate-700 leading-relaxed line-clamp-2">
                          {company.topStrength}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {company.routeSlugs.map((rs) => (
                            <span
                              key={rs}
                              className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#FAF8F5] text-slate-700 border border-stone-200"
                            >
                              {DIRECTORY_ROUTE_MAP[rs]?.shortLabel ?? rs}
                            </span>
                          ))}
                        </div>

                        <div className="space-y-1 pt-0.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Public facts found</span>
                            <span className="font-semibold text-[#0C1E2E] tabular-nums">
                              {company.completenessPct}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${company.completenessPct}%`,
                                backgroundColor:
                                  company.completenessPct < 70 ? "#64748B" : "#0D6E6E",
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Price box & actions */}
                      <div className="md:col-span-3 space-y-3 md:border-l md:border-stone-100 md:pl-5">
                        {company.allInUsd !== null && company.advertisedUsd !== null ? (
                          <div className="bg-[#FAF8F5] rounded-xl p-3 border border-stone-200/80 space-y-2">
                            <div className="text-[11px] text-slate-500 truncate">
                              {company.primaryRouteLabel}
                            </div>
                            <div className="font-heading font-bold text-lg text-[#0C1E2E] tabular-nums leading-none">
                              ~{formatUsd(company.allInUsd)}{" "}
                              <span className="text-xs font-normal text-slate-500">all-in</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden flex">
                              <div
                                className="h-full bg-[#0C1E2E]"
                                style={{ width: `${basePct}%` }}
                              />
                              {addPct > 0 && (
                                <div
                                  className="h-full bg-[#C85A32]"
                                  style={{ width: `${addPct}%` }}
                                />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums leading-tight">
                              Advertised {formatUsd(company.advertisedUsd)}
                              {company.addedUsd !== null && company.addedUsd > 0 && (
                                <span className="text-[#C85A32]">
                                  {" "}
                                  · +{formatUsd(company.addedUsd)} extras
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-[#FAF8F5] rounded-xl p-3 border border-stone-200/80 space-y-1">
                            <div className="font-heading font-semibold text-sm text-[#0C1E2E]">
                              Prices on request
                            </div>
                            <p className="text-[11px] text-slate-500 leading-snug">
                              Custom quote itinerary
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/companies/${company.slug}/`}
                            className="flex-1 inline-flex items-center justify-center bg-[#0C1E2E] hover:bg-[#132C42] text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap min-h-[36px]"
                          >
                            View profile →
                          </Link>
                          <CompareToggleButton
                            slug={company.slug}
                            brandName={company.brandName}
                            operatorRole={company.operatorRole}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom-sheet filter drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-[#0C1E2E]/50"
          role="dialog"
          aria-modal="true"
          aria-label="Filter companies"
        >
          <div className="bg-white rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
                Filter companies
              </h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close filters"
                className="p-2 text-slate-500 hover:text-[#0C1E2E]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {FilterControls}
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="w-full bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white font-semibold py-3 rounded-xl min-h-[44px]"
            >
              Show {matches.length} {matches.length === 1 ? "company" : "companies"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
