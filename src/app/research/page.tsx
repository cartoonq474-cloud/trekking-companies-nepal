import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Compass,
  Download,
  FileCheck2,
  Globe2,
  PieChart,
  ShieldCheck,
} from "lucide-react";
import { computeEbcIndexStats, loadDataset } from "@/lib/data/repository";
import {
  computeMultiRoutePriceStats,
  computeOperatorCensusStats,
  computeTransparencyStats,
  OPEN_DATASET_FILES,
  RESEARCH_STUDIES,
  RESEARCH_UPDATED_LABEL,
  type ResearchSlug,
} from "@/lib/data/research";
import { formatUsd } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Trekking Companies Nepal Research — 5 Industry Studies & Open Datasets",
  description:
    "Original, public-record pricing studies, official registry transparency audit, operator census, and downloadable CC BY 4.0 datasets for Nepal's trekking sector.",
  alternates: { canonical: "/research/" },
};

const STUDY_ICONS: Record<ResearchSlug, typeof BarChart3> = {
  "everest-base-camp-price-index": BarChart3,
  "annapurna-manaslu-langtang-price-index": Compass,
  "nepal-trekking-transparency-report": FileCheck2,
  "local-vs-international-operators": Globe2,
  "nepal-trekking-operator-census": PieChart,
};

export default function ResearchHubPage() {
  const dataset = loadDataset();
  const ebcStats = computeEbcIndexStats(dataset);
  const multiStats = computeMultiRoutePriceStats(dataset);
  const transparency = computeTransparencyStats(dataset);
  const census = computeOperatorCensusStats(dataset);
  const localIntlGapUsd = Math.max(
    0,
    ebcStats.intlAvgNormalizedUsd - ebcStats.localAvgNormalizedUsd
  );

  const studyCards = RESEARCH_STUDIES.map((study) => {
    let sampleLabel = `n=${dataset.companies.length} operators`;
    let statPill = "";
    let pillTone = "bg-[#C85A32]/10 text-[#9A3D1D]";

    if (study.slug === "everest-base-camp-price-index") {
      sampleLabel = `n=${ebcStats.sampleSize} EBC quotes`;
      statPill = `Avg. added costs: +${formatUsd(ebcStats.avgGapUsd)}`;
    } else if (study.slug === "annapurna-manaslu-langtang-price-index") {
      sampleLabel = `n=${multiStats.totalPackages} quotes · 4 routes`;
      statPill = `${multiStats.inversionCount} headline-price inversions`;
    } else if (study.slug === "nepal-trekking-transparency-report") {
      sampleLabel = `n=${transparency.totalOperators} operators`;
      statPill = `${transparency.taanVerifiedPct}% Nepal TAAN verified`;
      pillTone = "bg-[#0D6E6E]/10 text-[#0D6E6E]";
    } else if (study.slug === "local-vs-international-operators") {
      sampleLabel = `n=${ebcStats.sampleSize} EBC quotes`;
      statPill = `Average gap: ${formatUsd(localIntlGapUsd)}`;
    } else if (study.slug === "nepal-trekking-operator-census") {
      sampleLabel = `n=${census.totalOperators} operators`;
      statPill = `${census.kathmanduCount} KTM · ${census.pokharaCount} PKR · ${census.intlOperators} Intl`;
      pillTone = "bg-[#0C1E2E]/10 text-[#0C1E2E]";
    }

    return {
      ...study,
      sampleLabel,
      statPill,
      pillTone,
      Icon: STUDY_ICONS[study.slug],
    };
  });

  return (
    <div className="bg-[#FAF8F5]">
      {/* Dark navy hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl pt-8 pb-20 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Research</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Original Nepal Trekking Industry Research
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Five public-record studies pairing visual charts with native data tables, collection
              dates, transparent formulas, and free CSV/JSON downloads — built for travelers,
              journalists, and researchers.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* Overlapping 4-column KPI ribbon */}
        <section
          aria-label="Research dataset highlights"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Operators audited</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {dataset.companies.length}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Priced treks compared</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {census.totalPackages}
            </div>
          </div>
          <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
            <div className="text-xs font-medium text-stone-500">Verified registry records</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
              {transparency.anyVerifiedCount} of {transparency.totalOperators}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Original studies</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
              {RESEARCH_STUDIES.length}
            </div>
          </div>
        </section>

        {/* 5-study cards grid */}
        <section aria-label="Published studies" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {studyCards.map((study, idx) => {
            const Icon = study.Icon;
            const isLead = idx === 0;
            return (
              <Link
                key={study.slug}
                href={`/research/${study.slug}/`}
                className={`group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-6 sm:p-7 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-6 ${
                  isLead ? "md:col-span-2" : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                      <Icon className="w-3.5 h-3.5 text-[#0D6E6E]" aria-hidden="true" />
                      {study.category}
                    </span>
                    <span className="text-xs font-medium text-stone-500 tabular-nums">
                      {study.sampleLabel}
                    </span>
                  </div>

                  <div className="space-y-2 max-w-3xl">
                    <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors leading-snug">
                      {study.title}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed">{study.shortDesc}</p>
                  </div>

                  <div>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tabular-nums ${study.pillTone}`}
                    >
                      {study.statPill}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E]">
                  Read full study
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </section>

        {/* Open Datasets (CC BY 4.0) */}
        <section
          id="open-datasets"
          aria-labelledby="open-datasets-heading"
          className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2
                id="open-datasets-heading"
                className="font-heading font-bold text-xl text-[#0C1E2E]"
              >
                Open Datasets (CC BY 4.0)
              </h2>
              <p className="text-sm text-stone-600">
                Download our structured public-record datasets for research, journalism, or analysis.
                Updated {RESEARCH_UPDATED_LABEL}. Please credit Trekking Companies Nepal when citing.
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#0D6E6E]/10 text-[#0D6E6E] shrink-0 w-fit">
              Free download · CC BY 4.0
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {OPEN_DATASET_FILES.map((file) => (
              <a
                key={file.contentUrl}
                href={file.contentUrl}
                download
                className="group flex items-start justify-between gap-3 p-4 rounded-xl border border-stone-200 hover:border-[#0D6E6E] bg-[#FAF8F5] hover:bg-white transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-heading font-bold text-sm text-[#0C1E2E] group-hover:text-[#0D6E6E]">
                    {file.shortLabel}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{file.description}</p>
                </div>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-stone-200 group-hover:border-[#0D6E6E] text-[#0D6E6E] shrink-0">
                  <Download className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* How our research is compiled + cross-links */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-heading font-bold text-lg text-[#0C1E2E]">
              <ShieldCheck className="w-5 h-5 text-[#0D6E6E]" aria-hidden="true" />
              How our research is compiled
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              Figures are gathered solely from publicly published operator websites and official
              online registries such as TAAN and TAAN Gandaki. Quote-only agencies are clearly
              excluded from numerical averages so we never invent placeholder prices. Updated{" "}
              {RESEARCH_UPDATED_LABEL}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/tools/cost-calculator/"
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Check your quote
            </Link>
            <Link
              href="/guides/"
              className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
              Vetting guides
            </Link>
          </div>
        </section>

        {/* Bottom independence & logo notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Research datasets are independent and compiled from public sources. No operator pays to
            be featured or adjusted. Company logos remain trademarks of their owners and appear for
            identification only.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              Methodology
            </Link>
            <Link
              href="/editorial/corrections/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Submit a correction
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
