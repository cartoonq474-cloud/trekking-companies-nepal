"use client";

import { useCompare } from "./CompareContext";

interface CompareToggleButtonProps {
  slug: string;
  brandName: string;
  operatorRole: string;
  variant?: "light" | "dark";
}

export function CompareToggleButton({
  slug,
  brandName,
  operatorRole,
  variant = "light",
}: CompareToggleButtonProps) {
  const { isPinned, togglePin } = useCompare();
  const pinned = isPinned(slug);

  if (variant === "dark") {
    return (
      <button
        type="button"
        onClick={() => togglePin({ slug, brandName, operatorRole })}
        aria-pressed={pinned}
        className={
          pinned
            ? "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 text-emerald-200 text-sm font-semibold transition-colors whitespace-nowrap min-h-[42px]"
            : "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-transparent bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors whitespace-nowrap min-h-[42px]"
        }
      >
        {pinned ? "In compare ✓" : "Add to compare"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => togglePin({ slug, brandName, operatorRole })}
      aria-pressed={pinned}
      className={
        pinned
          ? "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-tealBrand bg-teal-50 text-tealBrand text-xs font-semibold transition-colors whitespace-nowrap"
          : "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-[#0C1E2E] hover:border-tealBrand hover:text-tealBrand text-xs font-semibold transition-colors whitespace-nowrap"
      }
    >
      {pinned ? "Added ✓" : "Compare"}
    </button>
  );
}
