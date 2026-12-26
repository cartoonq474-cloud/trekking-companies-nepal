"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Copy, Plus, X } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import {
  COMPARISON_GROUPS,
  COMPARISON_ROWS,
  getLowestPricedSlug,
  type ComparisonItem,
  type ComparisonRowSpec,
} from "@/lib/data/comparison";
import { formatUsd } from "@/lib/utils";

function getStatusPillClass(val: string): string {
  const lower = val.toLowerCase();
  if (lower === "included" || lower.includes("— verified") || lower === "verified") {
    return "bg-emerald-50 text-emerald-800 border-emerald-200";
  }
  if (lower === "excluded") {
    return "bg-orange-50 text-[#9A3D1D] border-orange-200";
  }
  if (lower === "optional add-on") {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (lower.includes("company-reported")) {
    return "bg-sky-50 text-sky-900 border-sky-200";
  }
  return "bg-stone-100 text-stone-600 border-stone-200";
}

function renderCellContent(row: ComparisonRowSpec, item: ComparisonItem, isLowest: boolean) {
  const val = row.getValue(item);

  if (row.kind === "status") {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusPillClass(val)}`}
      >
        {val}
      </span>
    );
  }

  if (row.kind === "price_all_in") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`font-heading font-bold text-base tabular-nums ${
            isLowest ? "text-[#0D6E6E]" : "text-[#0C1E2E]"
          }`}
        >
          {val}
        </span>
        {isLowest && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0D6E6E]/10 text-[#0D6E6E]">
            Lowest in set
          </span>
        )}
      </div>
    );
  }

  if (row.kind === "price_added") {
    const hasAdded = item.addedEbcUsd !== null && item.addedEbcUsd > 0;
    return (
      <span
        className={`tabular-nums font-medium ${
          hasAdded ? "text-[#C85A32]" : "text-stone-500"
        }`}
      >
        {val}
      </span>
    );
  }

  if (row.kind === "price_advertised") {
    return <span className="tabular-nums font-medium text-[#0C1E2E]">{val}</span>;
  }

  if (row.kind === "completeness") {
    return (
      <div className="space-y-1.5 max-w-[140px]">
        <span className="text-sm font-semibold text-[#0C1E2E] tabular-nums">{val}</span>
        <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0D6E6E]"
            style={{ width: `${Math.min(100, Math.max(0, item.completenessPct))}%` }}
          />
        </div>
      </div>
    );
  }

  return <span className="text-stone-700 leading-snug">{val}</span>;
}

export function ComparisonMatrixClient({
  allCompanies,
  initialSlugs,
}: {
  allCompanies: ComparisonItem[];
  initialSlugs: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const fromUrl = searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
    const valid = fromUrl.filter((s) => allCompanies.some((c) => c.slug === s));
    if (valid.length >= 1) return valid.slice(0, 3);
    return initialSlugs.slice(0, 3);
  });
  const [diffsOnly, setDiffsOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileLeftIdx, setMobileLeftIdx] = useState(0);
  const [mobileRightIdx, setMobileRightIdx] = useState(1);

  const selected = useMemo(
    () =>
      selectedSlugs
        .map((s) => allCompanies.find((c) => c.slug === s))
        .filter((c): c is ComparisonItem => Boolean(c)),
    [selectedSlugs, allCompanies]
  );

  const lowestSlug = useMemo(() => getLowestPricedSlug(selected), [selected]);

  const updateUrl = (slugs: string[]) => {
    const next = Array.from(new Set(slugs)).slice(0, 3);
    setSelectedSlugs(next);
    if (mobileLeftIdx >= next.length) setMobileLeftIdx(0);
    if (mobileRightIdx >= next.length) setMobileRightIdx(Math.max(0, next.length - 1));
    const qs = next.length > 0 ? `?ids=${next.join(",")}` : "";
    router.replace(`/compare/${qs}`, { scroll: false });
  };

  const replaceSlot = (idx: number, slug: string) => {
    const next = [...selectedSlugs];
    next[idx] = slug;
    updateUrl(next);
  };

  const removeSlot = (slug: string) => {
    if (selectedSlugs.length <= 1) return;
    updateUrl(selectedSlugs.filter((s) => s !== slug));
  };

  const addSlot = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 3) return;
    updateUrl([...selectedSlugs, slug]);
  };

  const copyShareUrl = async () => {
    const shareUrl = `${window.location.origin}/compare/?ids=${selectedSlugs.join(",")}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const diffRowCount = useMemo(() => {
    if (selected.length < 2) return COMPARISON_ROWS.length;
    return COMPARISON_ROWS.filter((row) => {
      const vals = selected.map((c) => row.getValue(c).trim().toLowerCase());
      return new Set(vals).size > 1;
    }).length;
  }, [selected]);

  const visibleRows = useMemo(() => {
    if (!diffsOnly || selected.length < 2) return COMPARISON_ROWS;
    return COMPARISON_ROWS.filter((row) => {
      const vals = selected.map((c) => row.getValue(c).trim().toLowerCase());
      return new Set(vals).size > 1;
    });
  }, [diffsOnly, selected]);

  const groups = COMPARISON_GROUPS.filter((g) => visibleRows.some((r) => r.group === g));
  const availableToAdd = allCompanies.filter((c) => !selectedSlugs.includes(c.slug));

  const mobileLeft = selected[Math.min(mobileLeftIdx, Math.max(0, selected.length - 1))];
  const mobileRight =
    selected.length >= 2
      ? selected[Math.min(mobileRightIdx, selected.length - 1)]
      : undefined;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#0C1E2E] cursor-pointer min-h-[40px] select-none">
            <input
              type="checkbox"
              checked={diffsOnly}
              onChange={(e) => setDiffsOnly(e.target.checked)}
              className="w-4 h-4 accent-[#0D6E6E] rounded"
            />
            <span>Show differences only</span>
          </label>
          {selected.length >= 2 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FAF8F5] text-stone-600 border border-stone-200 tabular-nums">
              {diffsOnly
                ? `${diffRowCount} of ${COMPARISON_ROWS.length} rows differ`
                : `${diffRowCount} differences`}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableToAdd.length > 0 && selected.length < 3 && (
            <div className="relative inline-flex items-center">
              <Plus
                className="w-4 h-4 text-[#0D6E6E] pointer-events-none absolute left-3"
                aria-hidden="true"
              />
              <select
                aria-label="Add a company to comparison"
                value=""
                onChange={(e) => addSlot(e.target.value)}
                className="text-sm font-medium border border-stone-200 hover:border-[#0D6E6E] rounded-full pl-8 pr-4 py-2 bg-[#FAF8F5] text-[#0C1E2E] min-h-[40px] cursor-pointer transition-colors"
              >
                <option value="">Add company ({selected.length}/3)</option>
                {availableToAdd.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.brandName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={copyShareUrl}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full border border-stone-200 bg-white hover:border-[#0D6E6E] text-[#0C1E2E] min-h-[40px] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                Link copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
                Copy shareable link
              </>
            )}
          </button>
        </div>
      </div>

      {/* DESKTOP: Sticky 3-Column Matrix */}
      <div className="hidden md:block md:overflow-x-auto lg:overflow-x-clip bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
        <table className="w-full text-sm border-separate border-spacing-0">
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky top-[68px] z-20 p-5 text-left align-bottom w-56 bg-[#FAF8F5] border-b border-r border-stone-200 rounded-tl-2xl"
              >
                <div className="space-y-1">
                  <div className="font-heading font-bold text-sm text-[#0C1E2E]">
                    Comparison criteria
                  </div>
                  <p className="text-xs font-normal text-stone-600 leading-snug">
                    Public-record disclosures and standard 2027 cost estimates.
                  </p>
                </div>
              </th>
              {selected.map((c, idx) => {
                const isLowest = lowestSlug === c.slug;
                return (
                  <th
                    key={c.slug}
                    scope="col"
                    className={`sticky top-[68px] z-20 p-5 text-left align-top bg-white border-b border-r last:border-r-0 border-stone-200 shadow-sm min-w-[230px] last:rounded-tr-2xl ${
                      isLowest ? "border-t-2 border-t-[#0D6E6E]" : ""
                    }`}
                  >
                    <div className="space-y-3 font-normal">
                      <div className="flex items-center justify-between gap-2 min-h-[40px]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CompanyLogo slug={c.slug} name={c.brandName} size={40} />
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FAF8F5] text-stone-700 border border-stone-200 truncate max-w-full">
                            {c.roleLabel}
                          </span>
                        </div>
                        {selected.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSlot(c.slug)}
                            aria-label={`Remove ${c.brandName}`}
                            className="text-stone-400 hover:text-[#0C1E2E] hover:bg-stone-100 rounded-lg p-1 transition-colors shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <select
                        aria-label={`Select company for column ${idx + 1}`}
                        value={c.slug}
                        onChange={(e) => replaceSlot(idx, e.target.value)}
                        className="w-full font-heading font-bold text-sm text-[#0C1E2E] bg-[#FAF8F5] border border-stone-200 hover:border-[#0D6E6E] rounded-xl px-3 py-2 cursor-pointer transition-colors"
                      >
                        {allCompanies.map((opt) => (
                          <option key={opt.slug} value={opt.slug}>
                            {opt.brandName}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-xs font-semibold text-[#0C1E2E] tabular-nums">
                          {c.allInEbcUsd !== null
                            ? `~${formatUsd(c.allInEbcUsd)} all-in`
                            : "Prices on request"}
                        </span>
                        <Link
                          href={`/companies/${c.slug}/`}
                          className="text-xs font-semibold text-[#0D6E6E] hover:underline whitespace-nowrap"
                        >
                          View profile →
                        </Link>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {groups.map((groupName) => {
              const rows = visibleRows.filter((r) => r.group === groupName);
              return (
                <FragmentGroup key={groupName} title={groupName} colSpan={selected.length + 1}>
                  {rows.map((row) => {
                    const values = selected.map((c) => row.getValue(c).trim().toLowerCase());
                    const hasDiff = selected.length > 1 && new Set(values).size > 1;
                    return (
                      <tr
                        key={row.id}
                        className={`border-b border-stone-100 last:border-b-0 ${
                          hasDiff && diffsOnly ? "bg-amber-50/50" : "bg-white"
                        }`}
                      >
                        <th
                          scope="row"
                          className="p-4 text-left text-xs sm:text-sm font-medium text-stone-600 bg-[#FAF8F5]/60 border-b border-r border-stone-200 align-top"
                        >
                          {row.label}
                        </th>
                        {selected.map((c) => {
                          const isLowestPriceCell =
                            row.kind === "price_all_in" && lowestSlug === c.slug;
                          return (
                            <td
                              key={`${row.id}-${c.slug}`}
                              className={`p-4 border-b border-r last:border-r-0 border-stone-200 align-top ${
                                isLowestPriceCell ? "bg-[#0D6E6E]/5" : ""
                              }`}
                            >
                              {renderCellContent(row, c, lowestSlug === c.slug)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </FragmentGroup>
              );
            })}
          </tbody>
        </table>

        {visibleRows.length === 0 && (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#0C1E2E]">
              Every displayed attribute matches across these operators.
            </p>
            <button
              type="button"
              onClick={() => setDiffsOnly(false)}
              className="text-xs font-semibold text-[#0D6E6E] hover:underline"
            >
              Show all {COMPARISON_ROWS.length} rows
            </button>
          </div>
        )}
      </div>

      {/* MOBILE: Dedicated 2-Company Pair Switcher (Zero Horizontal Scroll) */}
      <div className="md:hidden space-y-4">
        {selected.length >= 2 && (
          <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-3 sticky top-[68px] z-10 space-y-2">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <select
                aria-label="Left mobile company"
                value={Math.min(mobileLeftIdx, selected.length - 1)}
                onChange={(e) => setMobileLeftIdx(Number(e.target.value))}
                className="w-full text-xs font-heading font-bold text-[#0C1E2E] bg-[#FAF8F5] border border-stone-200 rounded-xl px-2.5 py-2.5 min-h-[44px]"
              >
                {selected.map((c, idx) => (
                  <option key={c.slug} value={idx}>
                    {c.brandName}
                  </option>
                ))}
              </select>
              <span className="text-xs font-medium text-stone-500 px-0.5">vs</span>
              <select
                aria-label="Right mobile company"
                value={Math.min(mobileRightIdx, selected.length - 1)}
                onChange={(e) => setMobileRightIdx(Number(e.target.value))}
                className="w-full text-xs font-heading font-bold text-[#0C1E2E] bg-[#FAF8F5] border border-stone-200 rounded-xl px-2.5 py-2.5 min-h-[44px]"
              >
                {selected.map((c, idx) => (
                  <option key={c.slug} value={idx}>
                    {c.brandName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] px-0.5">
              {mobileLeft && (
                <Link
                  href={`/companies/${mobileLeft.slug}/`}
                  className="font-semibold text-[#0D6E6E] hover:underline truncate"
                >
                  {mobileLeft.brandName} profile →
                </Link>
              )}
              {mobileRight && mobileRight.slug !== mobileLeft?.slug && (
                <Link
                  href={`/companies/${mobileRight.slug}/`}
                  className="font-semibold text-[#0D6E6E] hover:underline truncate text-right"
                >
                  {mobileRight.brandName} profile →
                </Link>
              )}
            </div>
          </div>
        )}

        {groups.map((groupName) => {
          const rows = visibleRows.filter((r) => r.group === groupName);
          return (
            <div
              key={groupName}
              className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] overflow-hidden"
            >
              <div className="bg-[#FAF8F5] border-b border-stone-200 px-4 py-2.5 font-heading font-bold text-sm text-[#0C1E2E]">
                {groupName}
              </div>
              <div className="divide-y divide-stone-100">
                {rows.map((row) => {
                  const pairValues = [mobileLeft, mobileRight]
                    .filter((c): c is ComparisonItem => Boolean(c))
                    .map((c) => row.getValue(c).trim().toLowerCase());
                  const hasDiff = pairValues.length > 1 && new Set(pairValues).size > 1;
                  return (
                    <div
                      key={row.id}
                      className={`p-3.5 space-y-2 ${hasDiff && diffsOnly ? "bg-amber-50/50" : ""}`}
                    >
                      <div className="text-xs font-medium text-stone-600">{row.label}</div>
                      <div
                        className={`grid gap-2.5 text-xs ${
                          mobileRight ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        {mobileLeft && (
                          <div
                            className={`rounded-xl p-2.5 border space-y-1.5 min-w-0 ${
                              row.kind === "price_all_in" && lowestSlug === mobileLeft.slug
                                ? "bg-[#0D6E6E]/5 border-[#0D6E6E]/30"
                                : "bg-[#FAF8F5] border-stone-200/80"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <CompanyLogo
                                slug={mobileLeft.slug}
                                name={mobileLeft.brandName}
                                size={22}
                              />
                              <span className="text-[11px] font-medium text-stone-600 truncate">
                                {mobileLeft.brandName}
                              </span>
                            </div>
                            <div className="text-xs leading-snug break-words">
                              {renderCellContent(row, mobileLeft, lowestSlug === mobileLeft.slug)}
                            </div>
                          </div>
                        )}
                        {mobileRight && (
                          <div
                            className={`rounded-xl p-2.5 border space-y-1.5 min-w-0 ${
                              row.kind === "price_all_in" && lowestSlug === mobileRight.slug
                                ? "bg-[#0D6E6E]/5 border-[#0D6E6E]/30"
                                : "bg-[#FAF8F5] border-stone-200/80"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <CompanyLogo
                                slug={mobileRight.slug}
                                name={mobileRight.brandName}
                                size={22}
                              />
                              <span className="text-[11px] font-medium text-stone-600 truncate">
                                {mobileRight.brandName}
                              </span>
                            </div>
                            <div className="text-xs leading-snug break-words">
                              {renderCellContent(row, mobileRight, lowestSlug === mobileRight.slug)}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {visibleRows.length === 0 && (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#0C1E2E]">
              Every displayed attribute matches across these operators.
            </p>
            <button
              type="button"
              onClick={() => setDiffsOnly(false)}
              className="text-xs font-semibold text-[#0D6E6E] hover:underline"
            >
              Show all {COMPARISON_ROWS.length} rows
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function FragmentGroup({
  title,
  colSpan,
  children,
}: {
  title: string;
  colSpan: number;
  children: React.ReactNode;
}) {
  return (
    <>
      <tr className="bg-[#FAF8F5]">
        <td
          colSpan={colSpan}
          className="px-4 py-2.5 font-heading font-bold text-xs sm:text-sm text-[#0C1E2E] border-b border-stone-200"
        >
          {title}
        </td>
      </tr>
      {children}
    </>
  );
}
