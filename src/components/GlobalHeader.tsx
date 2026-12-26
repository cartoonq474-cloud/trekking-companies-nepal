"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Scale, X } from "lucide-react";
import { GlobalSearch, type SearchItem } from "./GlobalSearch";
import { useCompare } from "./CompareContext";

interface NavGroup {
  label: string;
  items: Array<{ label: string; href: string; desc?: string }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Companies",
    items: [
      { label: "All Trekking Companies", href: "/companies/", desc: "Search & filter directory" },
      { label: "Local Nepal Operators", href: "/best/local-operators/", desc: "Direct Kathmandu & Pokhara" },
      { label: "Budget & Value", href: "/best/budget/", desc: "Estimated all-in value" },
      { label: "Luxury Trekking", href: "/best/luxury/", desc: "True mountain lodges" },
      { label: "Beginners & Solo", href: "/best/beginners/", desc: "First-timer pacing" },
      { label: "Women Travelers", href: "/best/women-travelers/", desc: "Female guides & women-led" },
      { label: "Kathmandu & Pokhara", href: "/best/kathmandu/", desc: "Browse by HQ city" },
    ],
  },
  {
    label: "By Trek",
    items: [
      { label: "Everest Base Camp", href: "/best/everest-base-camp/", desc: "Khumbu · 5,364m" },
      { label: "Annapurna Base Camp", href: "/best/annapurna-base-camp/", desc: "ACAP · 4,130m" },
      { label: "Annapurna Circuit", href: "/best/annapurna-circuit/", desc: "Thorong La · 5,416m" },
      { label: "Manaslu Circuit", href: "/best/manaslu-circuit/", desc: "RAP · 5,106m" },
      { label: "Langtang Valley", href: "/best/langtang-valley/", desc: "Langtang NP · 4,984m" },
      { label: "Upper Mustang", href: "/best/upper-mustang/", desc: "RAP · 4,230m" },
      { label: "Kanchenjunga", href: "/best/kanchenjunga/", desc: "RAP · 5,143m" },
    ],
  },
  {
    label: "Compare",
    items: [
      { label: "Company Comparison Tool", href: "/compare/", desc: "Side-by-side 2–3 operators" },
      { label: "Trek Cost Calculator", href: "/tools/cost-calculator/", desc: "14-point all-in cost estimator" },
      { label: "Company Finder", href: "/tools/company-finder/", desc: "Filter by trek & travel style" },
      { label: "Booking Checklist", href: "/tools/booking-checklist/", desc: "Pre-deposit vetting questions" },
      { label: "Local vs. International", href: "/research/local-vs-international-operators/", desc: "Cost & bonding trade-offs" },
    ],
  },
  {
    label: "Research",
    items: [
      { label: "Research Center", href: "/research/", desc: "All 5 studies & open datasets" },
      { label: "EBC True-Cost Price Index", href: "/research/everest-base-camp-price-index/", desc: "Advertised vs. all-in study" },
      { label: "Annapurna & Manaslu Index", href: "/research/annapurna-manaslu-langtang-price-index/", desc: "4 non-EBC route benchmarks" },
      { label: "Transparency Report (2027)", href: "/research/nepal-trekking-transparency-report/", desc: "TAAN, pricing & policy audit" },
      { label: "Operator Census (2027)", href: "/research/nepal-trekking-operator-census/", desc: "HQ, decades & route coverage" },
      { label: "Agency-Vetting Guides", href: "/guides/", desc: "Ramechhap, rescue & RAP rules" },
      { label: "Industry Blog", href: "/blog/", desc: "Pricing, permits & policy briefings" },
    ],
  },
  {
    label: "Trust & Verify",
    items: [
      { label: "Credential Checker", href: "/verify/", desc: "Search all operator records" },
      { label: "Traveler Reviews", href: "/reviews/", desc: "Human-moderated trek reviews" },
      { label: "Write a Review", href: "/write-review/", desc: "Share a checked trip report" },
      { label: "Add Your Company", href: "/add-company/", desc: "Free moderated listing" },
      { label: "How to Verify an Agency", href: "/verify/how-to-verify/", desc: "TAAN, OCR, NMA & RAP" },
      { label: "Methodology & Labels", href: "/methodology/", desc: "2027 cost table & Phase 3 index" },
      { label: "Independence Charter", href: "/editorial/independence/", desc: "No paid rankings or placements" },
      { label: "Submit a Correction", href: "/editorial/corrections/", desc: "Right-of-reply (5–7 day SLA)" },
      { label: "About TCN", href: "/about/", desc: "Nepal-based research platform" },
    ],
  },
];

export function GlobalHeader({ searchItems }: { searchItems: SearchItem[] }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { items, compareHref } = useCompare();

  return (
    <header
      className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-subtleBorder"
      style={{ minHeight: "var(--header-height)" }}
    >
      <div className="tcn-container h-[68px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-8 h-8 rounded-lg bg-slateBrand text-white font-heading font-bold text-xs flex items-center justify-center tracking-tight">
            TCN
          </span>
          <div className="leading-tight">
            <span className="block font-heading font-bold text-sm sm:text-[15px] text-slateBrand tracking-tight">
              Trekking Companies Nepal
            </span>
            <span className="hidden sm:block text-[11px] text-inkMuted">
              Independent Comparison &amp; Verification
            </span>
          </div>
        </Link>

        {/* Desktop 5-bucket navigation */}
        <nav className="hidden lg:flex items-center gap-0.5 shrink-0" aria-label="Primary navigation">
          {NAV_GROUPS.map((group) => (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(group.label)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                aria-expanded={openMenu === group.label}
                onClick={() => setOpenMenu(openMenu === group.label ? null : group.label)}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 text-inkSecondary hover:text-slateBrand rounded-lg hover:bg-slate-50 transition-colors"
              >
                {group.label}
                <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
              </button>

              {openMenu === group.label && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50">
                  <div className="bg-white border border-subtleBorder rounded-xl shadow-cardHover py-2">
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="block px-4 py-2 hover:bg-slate-50 transition-colors"
                      >
                        <span className="block text-sm font-medium text-inkPrimary">
                          {item.label}
                        </span>
                        {item.desc && (
                          <span className="block text-xs text-inkMuted">{item.desc}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Right utility bar */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:block w-44 2xl:w-56">
            <GlobalSearch items={searchItems} placeholder="Search..." variant="header" />
          </div>

          <Link
            href={compareHref}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtleBorder bg-slate-50 hover:border-tealBrand hover:bg-teal-50 text-sm font-semibold text-slateBrand transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          >
            <Scale className="w-4 h-4 text-tealBrand" />
            <span className="hidden sm:inline">Compare</span>
            <span className="tabular-nums text-xs font-semibold bg-[#0C1E2E] text-white px-1.5 py-0.5 rounded-full">
              {items.length}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-subtleBorder text-slateBrand"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-subtleBorder bg-white max-h-[80vh] overflow-y-auto px-4 py-4 space-y-5 shadow-lg">
          <GlobalSearch items={searchItems} placeholder="Search companies or routes..." variant="header" />
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="font-heading font-semibold text-xs text-stone-500 mb-2">
                {group.label}
              </div>
              <div className="grid grid-cols-1 gap-1">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-2 px-2 rounded-lg text-sm font-medium text-inkPrimary hover:bg-slate-50"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
