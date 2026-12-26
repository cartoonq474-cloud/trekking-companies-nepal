"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useCompare } from "./CompareContext";

export function CompareTray() {
  const { items, maxItems, toastMessage, removePin, clearAll, compareHref } = useCompare();

  if (items.length === 0 && !toastMessage) {
    return null;
  }

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none">
      {toastMessage && (
        <div className="flex justify-center px-4 pb-2">
          <div
            role="alert"
            className="pointer-events-auto bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium px-4 py-2 rounded-full shadow-md"
          >
            {toastMessage}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div
          className="pointer-events-auto text-white border-t border-white/10 shadow-tray"
          style={{ backgroundColor: "var(--tray-bg)" }}
          aria-label="Company comparison shortlist tray"
        >
          <div className="tcn-container py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-teal-200 mr-1 tabular-nums">
                Comparing ({items.length}/{maxItems})
              </span>
              {items.map((item) => (
                <span
                  key={item.slug}
                  className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-sm px-2.5 py-1 rounded-full"
                >
                  <span className="truncate max-w-[140px] sm:max-w-[200px]">{item.brandName}</span>
                  <button
                    type="button"
                    onClick={() => removePin(item.slug)}
                    aria-label={`Remove ${item.brandName} from comparison`}
                    className="hover:text-teal-200 p-0.5 rounded-full"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-slate-300 hover:text-white underline underline-offset-2"
              >
                Clear
              </button>
              <Link
                href={compareHref}
                className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors min-h-[40px]"
              >
                Compare Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
