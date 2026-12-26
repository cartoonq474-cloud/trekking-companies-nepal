"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronUp, MinusCircle, PlusCircle, X } from "lucide-react";
import type { ProfilePackageView } from "@/lib/data/companyProfile";
import type { InclusionMatrix, InclusionStatus } from "@/lib/validation/schemas";
import { INCLUSION_LABELS } from "@/lib/normalization/allowances";
import { formatUsd } from "@/lib/utils";

const INCLUSION_GROUPS: Array<{ title: string; keys: Array<keyof InclusionMatrix> }> = [
  {
    title: "Flights & transfers",
    keys: [
      "domestic_flights",
      "ramechhap_transfer",
      "airport_transfers",
      "weather_delay_coverage",
    ],
  },
  {
    title: "Permits, meals & stays",
    keys: ["permits", "trail_meals", "kathmandu_hotel", "drinking_water"],
  },
  {
    title: "Guide, porters & safety",
    keys: ["licensed_guide", "porter_support", "staff_insurance", "gear_loan"],
  },
  {
    title: "Trail extras & tips",
    keys: ["trail_extras", "customary_tips"],
  },
];

function StatusPill({ status }: { status: InclusionStatus }) {
  if (status === "included") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-200 whitespace-nowrap">
        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Included
      </span>
    );
  }
  if (status === "excluded") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
        <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Excluded
      </span>
    );
  }
  if (status === "optional_addon") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 whitespace-nowrap">
        <PlusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Optional add-on
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-stone-100 text-slate-600 border border-stone-200 whitespace-nowrap">
      <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Not documented
    </span>
  );
}

export function PackageCostCard({ pkg }: { pkg: ProfilePackageView }) {
  const [expanded, setExpanded] = useState(false);

  const metaParts = [
    `Season ${pkg.seasonYear}`,
    `${pkg.durationDays} days (${pkg.acclimatizationDays} rest)`,
    pkg.pricingBasisLabel,
  ];
  if (pkg.singleSupplementUsd !== null) {
    metaParts.push(`Single room +${formatUsd(pkg.singleSupplementUsd)}`);
  }
  if (pkg.porterRatio) {
    metaParts.push(`Porter ratio ${pkg.porterRatio}`);
  }

  const barScale = Math.max(pkg.allInUsd, 1);
  const basePct = (pkg.advertisedUsd / barScale) * 100;
  const addedPct = (pkg.addedUsd / barScale) * 100;

  return (
    <article className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-5">
      {/* Package heading & pacing pill */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <Link
            href={`/best/${pkg.routeSlug}/`}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-[#0D6E6E] border border-teal-100 hover:border-[#0D6E6E]/40 transition-colors"
          >
            {pkg.routeName}
          </Link>
          <h3 className="font-heading font-bold text-lg text-[#0C1E2E] leading-snug">
            {pkg.packageName}
          </h3>
          <p className="text-xs text-slate-600 tabular-nums leading-relaxed">
            {metaParts.join(" · ")}
          </p>
        </div>
        <span
          className={
            pkg.pacingAligned
              ? "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-[#059669] border border-emerald-200 whitespace-nowrap self-start shrink-0"
              : "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap self-start shrink-0"
          }
        >
          {pkg.pacingLabel}
        </span>
      </div>

      {/* Stacked price bar & 3-column summary */}
      <div className="bg-[#FAF8F5] rounded-xl border border-stone-200/80 p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <div className="text-xs text-slate-600">Advertised price</div>
            <div className="font-heading font-semibold text-lg text-[#0C1E2E] tabular-nums">
              {formatUsd(pkg.advertisedUsd)}
            </div>
          </div>
          <div className="sm:border-l sm:border-stone-200 sm:pl-4">
            <div className="text-xs text-slate-600">Estimated missing extras</div>
            <div className="font-heading font-semibold text-lg text-[#C85A32] tabular-nums">
              +{formatUsd(pkg.addedUsd)}
            </div>
          </div>
          <div className="sm:border-l sm:border-stone-200 sm:pl-4">
            <div className="text-xs text-slate-600">Estimated all-in</div>
            <div className="font-heading font-bold text-xl text-[#0C1E2E] tabular-nums">
              ~{formatUsd(pkg.allInUsd)}
            </div>
          </div>
        </div>

        <div className="w-full h-3 rounded-full bg-stone-200/90 overflow-hidden flex">
          <div className="h-full bg-[#0C1E2E]" style={{ width: `${basePct}%` }} />
          {addedPct > 0 && (
            <div className="h-full bg-[#C85A32]" style={{ width: `${addedPct}%` }} />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0C1E2E]" />
              Advertised
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#C85A32]" />
              Added extras
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 font-semibold text-[#0D6E6E] hover:underline whitespace-nowrap"
          >
            {expanded
              ? "Hide breakdown"
              : `See what we added (+${formatUsd(pkg.addedUsd)})`}
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {expanded && (
          <div className="pt-3 border-t border-stone-200 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3 font-medium text-[#0C1E2E]">
              <span>Advertised package price</span>
              <span className="tabular-nums">{formatUsd(pkg.advertisedUsd)}</span>
            </div>
            {pkg.addedItems.length === 0 ? (
              <p className="text-[#059669] bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                All standard items, trail extras and customary tips are listed as included.
              </p>
            ) : (
              pkg.addedItems.map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-3 text-slate-700"
                >
                  <span>
                    + {item.label}{" "}
                    <span className="text-slate-500">({item.statusLabel.toLowerCase()})</span>
                  </span>
                  <span className="tabular-nums font-semibold text-[#C85A32] shrink-0">
                    +{formatUsd(item.addedUsd)}
                  </span>
                </div>
              ))
            )}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-200 font-bold text-sm text-[#0C1E2E]">
              <span>Estimated all-in total</span>
              <span className="tabular-nums">~{formatUsd(pkg.allInUsd)}</span>
            </div>
            {pkg.saarcSavingsUsd > 0 && (
              <p className="text-slate-600 pt-1">
                Indian and SAARC passport holders typically pay about{" "}
                <strong className="tabular-nums text-[#0C1E2E]">
                  {formatUsd(pkg.saarcSavingsUsd)}
                </strong>{" "}
                less in official park and permit fees on this route.
              </p>
            )}
            <p className="text-slate-500">
              Standard allowance table {pkg.formulaVersion}.{" "}
              <Link href="/methodology/" className="text-[#0D6E6E] hover:underline">
                How we calculate these estimates →
              </Link>
            </p>
          </div>
        )}
      </div>

      {/* Flight & weather-delay note */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm text-slate-700 leading-relaxed">
        <strong className="text-[#0C1E2E]">Flight &amp; weather-delay policy: </strong>
        {pkg.weatherDelayPolicyNote}
      </div>

      {/* Grouped 14-point inclusion table (open by default so native <table> is in raw SSR) */}
      <details
        open
        className="border border-stone-200 rounded-xl overflow-hidden bg-white group"
      >
        <summary className="px-4 py-3 bg-[#FAF8F5] border-b border-stone-200 cursor-pointer list-none flex items-center justify-between gap-3 font-heading font-semibold text-sm text-[#0C1E2E]">
          <span>What&rsquo;s included in this quote (14-point check)</span>
          <ChevronDown
            className="w-4 h-4 text-slate-500 shrink-0 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-slate-500 bg-white">
                <th scope="col" className="py-2.5 px-4 font-medium">
                  Item
                </th>
                <th scope="col" className="py-2.5 px-4 font-medium text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {INCLUSION_GROUPS.map((group) => (
                <Fragment key={group.title}>
                  <tr className="bg-stone-50/90 border-y border-stone-200/80">
                    <th
                      colSpan={2}
                      scope="colgroup"
                      className="py-2 px-4 text-left text-xs font-semibold text-[#0C1E2E]"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.keys.map((key) => (
                    <tr
                      key={key}
                      className="border-b border-stone-100 last:border-b-0 hover:bg-[#FAF8F5]/60"
                    >
                      <td className="py-2.5 px-4 text-slate-700">
                        {INCLUSION_LABELS[key] ?? key}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <StatusPill status={pkg.inclusions[key]} />
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}
