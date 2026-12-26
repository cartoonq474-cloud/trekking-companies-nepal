import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, FileCheck2, ShieldCheck } from "lucide-react";
import { loadDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "About Trekking Companies Nepal (TCN)",
  description:
    "About our independent Nepal-based trekking company comparison, verification, and industry intelligence platform.",
  alternates: { canonical: "/about/" },
};

const EXPLORE_LINKS = [
  {
    href: "/verify/",
    title: "Credential Checker",
    desc: "Inspect public registrations, TAAN listings, and overseas financial protection.",
    icon: ShieldCheck,
  },
  {
    href: "/editorial/independence/",
    title: "Independence Charter",
    desc: "Our four guardrails keeping rankings and research separate from commercial ties.",
    icon: Compass,
  },
  {
    href: "/methodology/",
    title: "Methodology",
    desc: "How we compare all-in costs, label verification states, and prepare Phase 3 scoring.",
    icon: BookOpen,
  },
  {
    href: "/editorial/corrections/",
    title: "Corrections & Right of Reply",
    desc: "Submit primary-sourced operator updates reviewed within 5–7 business days.",
    icon: FileCheck2,
  },
];

export default function AboutPage() {
  const dataset = loadDataset();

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
            <span className="text-white font-medium">About</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              About Trekking Companies Nepal
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              An independent discovery, comparison, verification, and industry research platform
              built exclusively for Nepal&rsquo;s trekking industry.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* Overlapping 4-column KPI ribbon */}
        <section
          aria-label="Platform snapshot"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Operators indexed</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {dataset.companies.length}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Major routes benchmarked</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {dataset.routes.length}
            </div>
          </div>
          <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
            <div className="text-xs font-medium text-stone-500">Official registries linked</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
              {dataset.authorities.length}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Paid rankings</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-emerald-700 tabular-nums">
              0
            </div>
          </div>
        </section>

        {/* Mission & publishing model */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-8 space-y-4 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            Our mission &amp; public-records-only publishing model
          </h2>
          <p>
            <strong className="text-[#0C1E2E]">Trekking Companies Nepal (TCN)</strong> does{" "}
            <strong className="text-[#0C1E2E]">not</strong> sell trekking packages, run competing
            tours, or accept paid rankings. Instead, we operate as an evidence-backed information
            layer helping international travelers cut through inflated review scores, self-ranking
            agency &ldquo;Top 10&rdquo; lists, and hidden trail exclusions.
          </p>
          <p>
            Every operator profile is compiled strictly under our{" "}
            <strong className="text-[#0C1E2E]">100% public-records-only model</strong> — drawn
            from official company websites and public institutional registries (OCR CAMIS, TAAN,
            TAAN Gandaki / Pokhara, NMA, NRB FX, Department of Immigration RAP, UK CAA ATOL, ABTA,
            ABTOT, and Certified B Corp). Missing policies are neutrally labeled{" "}
            <em>Not published</em> rather than assumed unsafe, and any operator can submit
            primary-sourced updates anytime through our Right-of-Reply portal (5–7 business day
            SLA). Data is refreshed semi-annually ahead of the Spring (Mar–May) and Autumn
            (Sep–Nov) booking windows.
          </p>
        </section>

        {/* How to explore the platform */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            How to explore the platform
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {EXPLORE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 font-heading font-bold text-base text-[#0C1E2E] group-hover:text-[#0D6E6E]">
                      <Icon className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
                      {item.title}
                    </div>
                    <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#0D6E6E] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Trekking Companies Nepal publishes organization-level business data from public sources
            only. Always confirm final terms directly with your chosen licensed operator.
          </p>
          <Link
            href="/editorial/privacy-terms/"
            className="font-medium text-[#0D6E6E] hover:underline shrink-0"
          >
            Privacy &amp; terms
          </Link>
        </footer>
      </div>
    </div>
  );
}
