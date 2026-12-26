"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export interface MetricBarRow {
  label: string;
  description?: string;
  primaryValue: number; // percentage 0..100 for bar width
  displayValue: string; // e.g., "74%" or "65"
  countText?: string; // e.g., "65 of 88"
  localText?: string; // optional comparison column
  intlText?: string; // optional comparison column
  barColor?: "navy" | "teal" | "terracotta";
}

const BAR_COLOR_CLASS = {
  navy: "bg-[#0C1E2E]",
  teal: "bg-[#0D6E6E]",
  terracotta: "bg-[#C85A32]",
} as const;

export function ResearchMetricBarBlock({
  title,
  subtitle,
  rows,
  mode = "percentage",
  citationText,
}: {
  title: string;
  subtitle: string;
  rows: MetricBarRow[];
  mode?: "percentage" | "comparison" | "count";
  citationText?: string;
}) {
  const [copied, setCopied] = useState(false);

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
      <div className="space-y-1">
        <h2 className="font-heading font-bold text-xl text-[#0C1E2E] tracking-tight">{title}</h2>
        <p className="text-sm text-stone-600">{subtitle}</p>
      </div>

      {/* Horizontal bar chart */}
      <div
        className="space-y-4"
        role="img"
        aria-label={`Horizontal bar chart for ${title}`}
      >
        {rows.map((row) => {
          const widthPct = Math.max(0, Math.min(100, row.primaryValue));
          const fillClass = BAR_COLOR_CLASS[row.barColor ?? "teal"];
          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-3 text-xs sm:text-sm">
                <div className="min-w-0">
                  <span className="font-semibold text-[#0C1E2E]">{row.label}</span>
                  {row.countText && (
                    <span className="ml-2 text-xs text-stone-500 tabular-nums">
                      ({row.countText})
                    </span>
                  )}
                </div>
                <span className="font-bold text-[#0C1E2E] tabular-nums shrink-0">
                  {row.displayValue}
                </span>
              </div>
              <div className="h-3.5 sm:h-4 w-full bg-stone-200/80 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${fillClass} transition-all`}
                  style={{ width: `${Math.max(widthPct > 0 ? 2 : 0, widthPct)}%` }}
                  title={`${row.label}: ${row.displayValue}`}
                />
              </div>
              {row.description && (
                <p className="text-xs text-stone-500 leading-relaxed">{row.description}</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Matching native HTML data table */}
      <div className="overflow-x-auto border border-stone-200 rounded-xl">
        <table className="w-full text-xs sm:text-sm border-collapse min-w-[460px]">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
              <th scope="col" className="py-3 px-4">Metric / Category</th>
              {mode === "comparison" ? (
                <>
                  <th scope="col" className="py-3 px-4 text-right">All operators</th>
                  <th scope="col" className="py-3 px-4 text-right">Nepal-based</th>
                  <th scope="col" className="py-3 px-4 text-right">International</th>
                </>
              ) : (
                <>
                  <th scope="col" className="py-3 px-4 text-right">
                    {mode === "count" ? "Count" : "Share"}
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    {mode === "count" ? "Share of total" : "Operators"}
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 tabular-nums">
            {rows.map((row) => (
              <tr key={row.label} className="bg-white">
                <td className="py-3 px-4 font-semibold text-[#0C1E2E]">{row.label}</td>
                {mode === "comparison" ? (
                  <>
                    <td className="py-3 px-4 text-right font-bold text-[#0C1E2E]">
                      {row.displayValue}
                      {row.countText && (
                        <span className="block text-[11px] font-normal text-stone-500">
                          {row.countText}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">{row.localText ?? "—"}</td>
                    <td className="py-3 px-4 text-right text-stone-700">{row.intlText ?? "—"}</td>
                  </>
                ) : (
                  <>
                    <td className="py-3 px-4 text-right font-bold text-[#0C1E2E]">
                      {row.displayValue}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-600">
                      {row.countText ?? "—"}
                    </td>
                  </>
                )}
              </tr>
            ))}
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
