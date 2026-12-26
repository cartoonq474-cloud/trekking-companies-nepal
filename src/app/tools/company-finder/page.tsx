import type { Metadata } from "next";
import Link from "next/link";
import { CompanyFinderClient, type FinderOperator } from "@/components/CompanyFinderClient";
import {
  formatCountryName,
  formatOperatorRole,
  formatPricingTransparency,
} from "@/lib/data/companyProfile";
import { formatBudgetLabel } from "@/lib/data/directory";
import { loadDataset } from "@/lib/data/repository";
import { buildBreadcrumbNode } from "@/lib/schema/jsonLd";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Nepal Trekking Company Finder — Match Operators to Your Trek",
  description:
    "Match your route, budget, operator ownership preference, and traveler requirements against 40 real Nepal trekking companies using transparent rules — zero paid placements.",
  alternates: { canonical: "/tools/company-finder/" },
};

export default function CompanyFinderPage() {
  const dataset = loadDataset();
  const operators: FinderOperator[] = dataset.companies.map((c) => {
    const routeNormalizedUsd: Record<string, number> = {};
    for (const pkg of c.packages) {
      routeNormalizedUsd[pkg.routeSlug] = pkg.normalization.normalizedAllInUsd;
    }
    return {
      slug: c.slug,
      brandName: c.brandName,
      operatorRole: c.operatorRole,
      roleLabel: formatOperatorRole(c.operatorRole),
      hqCity: c.hqCity,
      countryLabel: formatCountryName(c.hqCountry),
      budgetTier: c.budgetTier,
      budgetLabel: formatBudgetLabel(c.budgetTier),
      lodgeTier: c.lodgeTier,
      womenLed: c.womenLed,
      femaleGuideStatus: c.femaleGuideStatus,
      privateAvailable: c.privateAvailable,
      smallGroupAvailable: c.smallGroupAvailable,
      pricingTransparency: c.pricingTransparency,
      pricingLabel: formatPricingTransparency(c.pricingTransparency),
      completenessPct: c.completenessPct,
      routeSlugs: c.routeSlugs,
      verifiedCredentialLabels: c.verifiedCredentialLabels,
      routeNormalizedUsd,
    };
  });

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/company-finder/#app`,
        url: `${siteUrl}/tools/company-finder/`,
        name: "Nepal Trekking Company Finder",
        applicationCategory: "TravelApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${siteUrl}/#tcn-org` },
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Company Finder", url: "/tools/company-finder/" },
      ]),
    ],
  };

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Dark navy hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl pt-8 pb-12 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">Tools</span>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Company Finder</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Trekking Company Finder
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Filter all {dataset.companies.length} operators by trek, budget, local vs.
              international ownership, and travel preferences. Every result explains{" "}
              <em>why it matches</em> using public facts — zero paid placements or hidden boosts.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-10 space-y-10">
        <CompanyFinderClient operators={operators} />

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Matching uses deterministic rules based on published attributes and public records. No
            company pays for higher visibility. Company logos remain trademarks of their owners and
            appear for identification only.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/companies/" className="font-medium text-[#0D6E6E] hover:underline">
              Full directory
            </Link>
            <Link
              href="/editorial/privacy-terms/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Terms &amp; logo notice
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
