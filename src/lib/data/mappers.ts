import type { EnrichedCompany } from "./repository";
import type { SearchItem } from "@/components/GlobalSearch";
import { formatOperatorRole } from "./companyProfile";
import { BEST_HUBS } from "./hubs";
import { CURATED_MATCHUPS } from "./matchups";

export function buildGlobalSearchItems(companies: EnrichedCompany[]): SearchItem[] {
  return [
    ...companies.map((c) => ({
      label: c.brandName,
      sublabel: `${c.hqCity} · ${formatOperatorRole(c.operatorRole)}`,
      href: `/companies/${c.slug}/`,
      group: "Companies" as const,
    })),
    ...BEST_HUBS.map((h) => ({
      label: h.shortTitle,
      sublabel: h.title,
      href: `/best/${h.slug}/`,
      group: "By Trek & Hubs" as const,
    })),
    {
      label: "EBC True-Cost Price Index",
      sublabel: "Advertised vs. estimated all-in EBC study",
      href: "/research/everest-base-camp-price-index/",
      group: "Research" as const,
    },
    {
      label: "Local vs. International Operators Study",
      sublabel: "Cost gap & financial bonding trade-offs",
      href: "/research/local-vs-international-operators/",
      group: "Research" as const,
    },
    {
      label: "Agency-Vetting Guides",
      sublabel: "All due diligence & contract checklists",
      href: "/guides/",
      group: "Research" as const,
    },
    {
      label: "Lukla Flight Delay & Ramechhap Policy",
      sublabel: "Manthali transfers, buffer days & 6 clauses",
      href: "/guides/lukla-flight-delay-ramechhap-policy/",
      group: "Research" as const,
    },
    {
      label: "Helicopter Rescue Scam Protection",
      sublabel: "Rescue fraud red flags & HRA clinic guide",
      href: "/guides/helicopter-rescue-scam-protection/",
      group: "Research" as const,
    },
    {
      label: "Mandatory Guide & Solo Manaslu Rules",
      sublabel: "ACAP, Everest & March 2026 solo RAP reform",
      href: "/guides/mandatory-guide-solo-manaslu-rules/",
      group: "Research" as const,
    },
    {
      label: "Company Credential Checker",
      sublabel: "Search TAAN, OCR, ATOL, ABTOT & B Corp",
      href: "/verify/",
      group: "Research" as const,
    },
    {
      label: "Trek Cost Calculator",
      sublabel: "Estimate true all-in trek cost (2027 rates)",
      href: "/tools/cost-calculator/",
      group: "Research" as const,
    },
    {
      label: "Booking Due Diligence Checklist",
      sublabel: "Pre-deposit questions for Email / WhatsApp",
      href: "/tools/booking-checklist/",
      group: "Research" as const,
    },
    {
      label: "Trekking Company Finder",
      sublabel: "Filter by trek, budget & travel style",
      href: "/tools/company-finder/",
      group: "Research" as const,
    },
    ...CURATED_MATCHUPS.map((m) => ({
      label: m.title,
      sublabel: "Head-to-head editorial comparison",
      href: `/compare/${m.slug}/`,
      group: "Research" as const,
    })),
  ];
}
