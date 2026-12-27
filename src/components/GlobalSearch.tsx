"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Building2, Compass, BarChart3 } from "lucide-react";

export interface SearchItem {
  label: string;
  sublabel: string;
  href: string;
  group: "Companies" | "By Trek & Hubs" | "Research";
}

interface GlobalSearchProps {
  items: SearchItem[];
  placeholder?: string;
  variant?: "header" | "hero";
  pill?: boolean;
  accentTheme?: "default" | "kohl";
}

export function GlobalSearch({
  items,
  placeholder = "Search companies, routes, or hubs...",
  variant = "header",
  pill = false,
  accentTheme = "default",
}: GlobalSearchProps) {
  const isKohl = accentTheme === "kohl";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 8);
    return items
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.sublabel.toLowerCase().includes(q)
      )
      .slice(0, 9);
  }, [items, query]);

  const groups: Array<"Companies" | "By Trek & Hubs" | "Research"> = [
    "Companies",
    "By Trek & Hubs",
    "Research",
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matches.length > 0 && query.trim()) {
      setOpen(false);
      router.push(matches[0].href);
    } else if (query.trim()) {
      setOpen(false);
      router.push(`/companies/?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/companies/");
    }
  };

  const GroupIcon = ({ group }: { group: SearchItem["group"] }) => {
    if (group === "Companies") {
      return <Building2 className={`w-3.5 h-3.5 ${isKohl ? "text-[#157A42]" : "text-tealBrand"}`} />;
    }
    if (group === "Research") {
      return <BarChart3 className={`w-3.5 h-3.5 ${isKohl ? "text-[#C41417]" : "text-ochreData"}`} />;
    }
    return <Compass className={`w-3.5 h-3.5 ${isKohl ? "text-[#121314]" : "text-slateBrand"}`} />;
  };

  return (
    <div className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={
            variant === "hero"
              ? "w-5 h-5 text-inkMuted absolute left-4 pointer-events-none"
              : "w-4 h-4 text-inkMuted absolute left-3 pointer-events-none"
          }
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 160)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={
            variant === "hero"
              ? pill
                ? `w-full pl-11 pr-24 sm:pl-12 sm:pr-32 py-4 text-base bg-white border border-white/80 rounded-full shadow-lg ${
                    isKohl ? "focus:border-[#2FB463]" : "focus:border-tealBrand"
                  } focus:outline-none text-inkPrimary placeholder:text-slate-500`
                : `w-full pl-12 pr-28 py-4 text-base bg-white border border-slate-300 rounded-xl shadow-card ${
                    isKohl ? "focus:border-[#2FB463]" : "focus:border-tealBrand"
                  } focus:outline-none text-inkPrimary placeholder:text-inkMuted`
              : "w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-subtleBorder rounded-lg focus:bg-white focus:border-tealBrand focus:outline-none text-inkPrimary placeholder:text-inkMuted"
          }
        />
        {variant === "hero" && (
          <button
            type="submit"
            className={
              pill
                ? isKohl
                  ? "absolute right-2 bg-[#2FB463] hover:bg-[#27A157] text-[#121314] font-semibold text-sm px-4 sm:px-6 py-2.5 rounded-full transition-colors min-h-[42px]"
                  : "absolute right-2 bg-tealBrand hover:bg-tealHover text-white font-semibold text-sm px-4 sm:px-6 py-2.5 rounded-full transition-colors min-h-[42px]"
                : isKohl
                  ? "absolute right-2 bg-[#2FB463] hover:bg-[#27A157] text-[#121314] font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors min-h-[40px]"
                  : "absolute right-2 bg-tealBrand hover:bg-tealHover text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors min-h-[40px]"
            }
          >
            Search
          </button>
        )}
      </form>

      {open && (
        <div
          className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-subtleBorder rounded-xl shadow-cardHover z-50 max-h-80 overflow-y-auto py-2"
          role="listbox"
        >
          {matches.length === 0 ? (
            <div className="px-4 py-3 text-sm text-inkSecondary">
              No matches for &ldquo;{query}&rdquo;.{" "}
              <Link
                href={`/companies/?q=${encodeURIComponent(query)}`}
                className={`${isKohl ? "text-[#157A42]" : "text-tealBrand"} font-medium underline`}
              >
                Search directory
              </Link>
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = matches.filter((m) => m.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-1 last:mb-0">
                  <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-inkMuted flex items-center gap-1.5">
                    <GroupIcon group={group} />
                    {group}
                  </div>
                  {groupItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex flex-col px-3.5 py-2 hover:bg-slate-50 transition-colors"
                    >
                      <span className="text-sm font-medium text-inkPrimary">{item.label}</span>
                      <span className="text-xs text-inkMuted">{item.sublabel}</span>
                    </Link>
                  ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
