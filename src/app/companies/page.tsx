import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryExplorerClient } from "@/components/DirectoryExplorerClient";
import { buildDirectoryData } from "@/lib/data/directory";
import { loadDatasetWithApprovedCompanies } from "@/lib/data/liveData";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasParams = Object.keys(params).length > 0;
  const count = (await loadDatasetWithApprovedCompanies()).companies.length;
  return {
    title: `Nepal Trekking Companies Directory — Compare ${count} Operators`,
    description:
      "Search, filter and compare local and international trekking companies operating in Nepal across Everest, Annapurna, Manaslu and Langtang using public records and estimated all-in costs.",
    alternates: { canonical: "/companies/" },
    robots: hasParams ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function CompaniesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; route?: string }>;
}) {
  const params = await searchParams;
  const dataset = await loadDatasetWithApprovedCompanies();
  const { items, routeCounts, stats } = buildDirectoryData(dataset);

  return (
    <div className="bg-[#FAF8F5]">
      {/* Dark Navy Directory Hero Band */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container py-8 sm:py-11 space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Companies</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
              Nepal trekking companies
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Filter by route, operator type, estimated all-in cost, accommodation and verified
              public registrations. Pin up to 3 operators to compare side by side — nobody pays to
              be listed or ranked here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-slate-200 tabular-nums border-t border-white/15">
            <span>
              <strong className="text-white font-semibold">{stats.total}</strong> companies checked
            </span>
            <span>
              <strong className="text-white font-semibold">{stats.localCount}</strong> Nepal-based
            </span>
            <span>
              <strong className="text-white font-semibold">{stats.pricedCount}</strong> with
              published prices
            </span>
            <span>
              <strong className="text-teal-300 font-semibold">0</strong> paid placements
            </span>
            <span className="text-slate-400 sm:ml-auto">Last checked 26 December 2026</span>
          </div>
        </div>
      </header>

      {/* Directory Explorer */}
      <div className="tcn-container py-8 sm:py-10">
        <DirectoryExplorerClient
          companies={items}
          routeCounts={routeCounts}
          initialQuery={typeof params.q === "string" ? params.q : ""}
          initialRoute={typeof params.route === "string" ? params.route : ""}
        />
      </div>

      {/* Bottom logo trademark & independence notice */}
      <div className="tcn-container pt-6 pb-12 border-t border-stone-200 text-xs text-slate-500">
        Company logos displayed for identification belong to their respective owners and do not
        imply endorsement or partnership. Nobody pays to be listed or ranked on Trekking Companies
        Nepal.{" "}
        <Link href="/editorial/privacy-terms/" className="text-[#0D6E6E] hover:underline">
          Logo &amp; data notice
        </Link>
      </div>
    </div>
  );
}
