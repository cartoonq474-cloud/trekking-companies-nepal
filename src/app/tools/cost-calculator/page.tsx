import type { Metadata } from "next";
import Link from "next/link";
import { CostCalculatorClient, type RouteBenchmarkStat } from "@/components/CostCalculatorClient";
import { ROUTE_ALLOWANCES_2027 } from "@/lib/normalization/allowances";
import { loadDataset } from "@/lib/data/repository";
import { buildBreadcrumbNode } from "@/lib/schema/jsonLd";
import { formatUsd, getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Nepal Trek Cost Calculator — Estimate Your True All-In Price",
  description:
    "Interactive 14-point Nepal trekking cost calculator. Enter any agency quote, toggle included vs. excluded items (Ramechhap, meals, tips, permits), and benchmark against real operators.",
  alternates: { canonical: "/tools/cost-calculator/" },
};

const ROUTE_NAMES: Record<string, string> = {
  "everest-base-camp": "Everest Base Camp",
  "annapurna-base-camp": "Annapurna Base Camp",
  "annapurna-circuit": "Annapurna Circuit",
  "manaslu-circuit": "Manaslu Circuit",
  "langtang-valley": "Langtang Valley",
  "upper-mustang": "Upper Mustang",
  "kanchenjunga": "Kanchenjunga",
};

export default function CostCalculatorPage() {
  const dataset = loadDataset();
  const routeStats: RouteBenchmarkStat[] = Object.keys(ROUTE_ALLOWANCES_2027).map((routeSlug) => {
    const matching = dataset.companies.flatMap((c) =>
      c.packages
        .filter((p) => p.routeSlug === routeSlug)
        .map((p) => ({ role: c.operatorRole, norm: p.normalization.normalizedAllInUsd }))
    );
    const values = matching.map((m) => m.norm);
    const localVals = matching.filter((m) => m.role === "direct_nepal_operator").map((m) => m.norm);
    const intlVals = matching.filter((m) => m.role !== "direct_nepal_operator").map((m) => m.norm);
    const avg = (arr: number[]) =>
      arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;

    return {
      routeSlug,
      routeName: ROUTE_NAMES[routeSlug] ?? routeSlug,
      sampleSize: matching.length,
      minNormalizedUsd: values.length > 0 ? Math.min(...values) : 0,
      avgNormalizedUsd: avg(values),
      maxNormalizedUsd: values.length > 0 ? Math.max(...values) : 0,
      localAvgUsd: localVals.length > 0 ? avg(localVals) : null,
      intlAvgUsd: intlVals.length > 0 ? avg(intlVals) : null,
    };
  });

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/cost-calculator/#app`,
        url: `${siteUrl}/tools/cost-calculator/`,
        name: "Nepal Trek Cost Calculator",
        applicationCategory: "TravelApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${siteUrl}/#tcn-org` },
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Trek Cost Calculator", url: "/tools/cost-calculator/" },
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
        <div className="tcn-container max-w-6xl pt-8 pb-12 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">Tools</span>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Trek Cost Calculator</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Nepal Trek Cost Calculator
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Have a trekking quote in your inbox? Enter the advertised USD price, mark what is
              included or excluded, and see your realistic all-in budget compared against{" "}
              {dataset.companies.length} real operators.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-6xl py-10 space-y-12">
        <CostCalculatorClient routeStats={routeStats} />

        {/* 2027 Standard Allowance Reference Table (required native table) */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              2027 Standard Allowance Reference Table (USD)
            </h2>
            <p className="text-sm text-stone-600">
              Exact baseline costs added whenever an item is marked <em>Excluded</em> or{" "}
              <em>Not listed</em>. See full rationale on our{" "}
              <Link href="/methodology/" className="text-[#0D6E6E] font-semibold hover:underline">
                methodology page
              </Link>
              .
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums min-w-[700px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4">Route</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Flights</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Ramechhap</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Intl / SAARC permit</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Meals / day</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Extras</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Tips</th>
                  <th scope="col" className="py-3.5 px-4">Recommended pace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {Object.values(ROUTE_ALLOWANCES_2027).map((row) => (
                  <tr key={row.routeSlug} className="bg-white">
                    <td className="py-3 px-4 font-semibold text-[#0C1E2E]">
                      {ROUTE_NAMES[row.routeSlug] ?? row.routeSlug}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">
                      {formatUsd(row.domesticFlightUsd)}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">
                      {formatUsd(row.ramechhapTransferUsd)}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700 whitespace-nowrap">
                      {formatUsd(row.intlPermitUsd)} / {formatUsd(row.saarcPermitUsd)}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">
                      {formatUsd(row.dailyTrailMealsUsd)}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">
                      {formatUsd(row.trailExtrasEstimateUsd)}
                    </td>
                    <td className="py-3 px-4 text-right text-stone-700">
                      {formatUsd(row.customaryTipsEstimateUsd)}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600 whitespace-nowrap">
                      ≥{row.wmsMinDays} days · ≥{row.wmsMinRestDays} rest
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Estimates use transparent 2027 baseline allowances compiled from public permit fees and
            operator pricing. Actual spending varies with personal habits, season, and room choice.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              Methodology
            </Link>
            <Link href="/research/" className="font-medium text-[#0D6E6E] hover:underline">
              Price index research
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
