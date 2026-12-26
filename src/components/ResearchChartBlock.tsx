"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { formatUsd } from "@/lib/utils";

export interface ChartDataRow {
  slug?: string;
  label: string;
  roleLabel: string;
  advertisedUsd: number;
  allInUsd: number;
}

export function ResearchChartBlock({
  title,
  subtitle,
  rows,
  citationText,
}: {
  title: string;
  subtitle: string;
  rows: ChartDataRow[];
  citationText?: string;
}) {
  const [copied, setCopied] = useState(false);
  const maxVal = Math.max(...rows.map((r) => r.allInUsd), 1000) * 1.08;

  const handleCopy = async () => {
    if (!citationText) return;
    try {
      await navigator.clipboard.writeText(citationText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-7 space-y-6">
      <div className="space-y-3">
        <div className="space-y-1">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E] tracking-tight">{title}</h2>
          <p className="text-sm text-stone-600">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-700">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm inline-block bg-[#0C1E2E]" aria-hidden="true" />
            Advertised package price
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm inline-block bg-[#C85A32]" aria-hidden="true" />
            Typical added costs
          </span>
        </div>
      </div>

      {/* Accessible stacked horizontal bar chart */}
      <div
        className="space-y-3.5"
        role="img"
        aria-label={`Stacked bar chart comparing advertised package price versus estimated all-in USD cost for ${title}`}
      >
        {rows.map((row) => {
          const advertisedPct = Math.max(2, (row.advertisedUsd / maxVal) * 100);
          const addedUsd = Math.max(0, row.allInUsd - row.advertisedUsd);
          const addedPct = (addedUsd / maxVal) * 100;

          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  {row.slug && <CompanyLogo slug={row.slug} name={row.label} size={24} />}
                  <div className="min-w-0 truncate">
                    {row.slug ? (
                      <Link
                        href={`/companies/${row.slug}/`}
                        className="font-semibold text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline"
                      >
                        {row.label}
                      </Link>
                    ) : (
                      <span className="font-semibold text-[#0C1E2E]">{row.label}</span>
                    )}
                    <span className="ml-1.5 text-xs text-stone-500 font-normal">
                      {row.roleLabel}
                    </span>
                  </div>
                </div>

                <div className="tabular-nums text-xs sm:text-sm text-stone-600 shrink-0 whitespace-nowrap">
                  <span>{formatUsd(row.advertisedUsd)}</span>
                  <span className="mx-1 text-stone-400" aria-hidden="true">
                    →
                  </span>
                  <strong className="text-[#0C1E2E]">~{formatUsd(row.allInUsd)}</strong>
                </div>
              </div>

              <div className="h-4 sm:h-5 w-full bg-stone-200/80 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-[#0C1E2E] transition-all"
                  style={{ width: `${advertisedPct}%` }}
                  title={`Advertised package price: ${formatUsd(row.advertisedUsd)}`}
                />
                {addedPct > 0 && (
                  <div
                    className="h-full bg-[#C85A32] transition-all"
                    style={{ width: `${addedPct}%` }}
                    title={`Typical added costs: +${formatUsd(addedUsd)}`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Matching native HTML data table for accessibility & search engines */}
      <div className="overflow-x-auto border border-stone-200 rounded-xl">
        <table className="w-full text-xs sm:text-sm border-collapse min-w-[540px]">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
              <th scope="col" className="py-3 px-4">Operator / Group</th>
              <th scope="col" className="py-3 px-4">Type</th>
              <th scope="col" className="py-3 px-4 text-right">Advertised</th>
              <th scope="col" className="py-3 px-4 text-right">Typical extras</th>
              <th scope="col" className="py-3 px-4 text-right">Estimated all-in</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 tabular-nums">
            {rows.map((row) => {
              const addedUsd = Math.max(0, row.allInUsd - row.advertisedUsd);
              return (
                <tr key={row.label} className="bg-white">
                  <td className="py-3 px-4 font-semibold text-[#0C1E2E]">
                    {row.slug ? (
                      <Link
                        href={`/companies/${row.slug}/`}
                        className="inline-flex items-center gap-2 hover:text-[#0D6E6E] hover:underline"
                      >
                        <CompanyLogo slug={row.slug} name={row.label} size={24} />
                        <span>{row.label}</span>
                      </Link>
                    ) : (
                      row.label
                    )}
                  </td>
                  <td className="py-3 px-4 text-stone-600">{row.roleLabel}</td>
                  <td className="py-3 px-4 text-right text-stone-700">
                    {formatUsd(row.advertisedUsd)}
                  </td>
                  <td className="py-3 px-4 text-right text-[#C85A32] font-semibold">
                    +{formatUsd(addedUsd)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#0C1E2E]">
                    ~{formatUsd(row.allInUsd)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {citationText && (
        <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-stone-600 leading-relaxed">{citationText}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-stone-200 rounded-full bg-white hover:border-[#0D6E6E] text-[#0C1E2E] shrink-0 min-h-[36px] transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#0D6E6E]" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Cite this data"}
          </button>
        </div>
      )}
    </div>
  );
}
