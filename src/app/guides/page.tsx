import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Compass,
  Plane,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { buildGuideArticleGraph } from "@/lib/schema/jsonLd";

export const metadata: Metadata = {
  title: "Agency-Vetting Guides — Due Diligence for Nepal Trekking Operators",
  description:
    "Focused buyer due diligence guides for vetting Nepal trekking companies: choosing an operator, Lukla/Ramechhap delay clauses, helicopter rescue safety, and solo/guide permit rules.",
  alternates: { canonical: "/guides/" },
};

const GUIDES = [
  {
    category: "Core framework",
    title: "How to Choose a Trekking Company in Nepal",
    desc: "Five practical checks to separate direct local operators from overseas brands, compare quotes on true all-in cost, verify acclimatization pacing, and check registrations.",
    href: "/guides/how-to-choose-trekking-company/",
    updated: "25 December 2026",
    icon: BookOpen,
  },
  {
    category: "Everest logistics",
    title: "Lukla Flight Delay & Ramechhap Transfer Policy Guide",
    desc: "Peak-season Manthali (Ramechhap) diversion costs (~$70 round-trip allowance), 1–3 day weather-delay liabilities, buffer days, and six written clauses to confirm.",
    href: "/guides/lukla-flight-delay-ramechhap-policy/",
    updated: "25 December 2026",
    icon: Plane,
  },
  {
    category: "Safety & fraud prevention",
    title: "Helicopter Rescue Scam Protection for Nepal Trekkers",
    desc: "Documented rescue-billing fraud mechanics, red flags vs. good-practice operator protocols, insurer-first escalation rules, and independent HRA clinic contacts.",
    href: "/guides/helicopter-rescue-scam-protection/",
    updated: "25 December 2026",
    icon: ShieldAlert,
  },
  {
    category: "Permits & compliance",
    title: "Mandatory Guide, Solo Trekker & Manaslu RAP Rules (2026–2027)",
    desc: "Region-by-region permit and guide matrix across ACAP, Langtang, Everest/Khumbu, and Restricted Areas — including Nepal's March 2026 solo RAP reform.",
    href: "/guides/mandatory-guide-solo-manaslu-rules/",
    updated: "25 December 2026",
    icon: Compass,
  },
];

export default function GuidesHubPage() {
  const jsonLd = buildGuideArticleGraph({
    slug: "",
    title: "Agency-Vetting Guides — Trekking Companies Nepal",
    description:
      "Buyer due diligence guides focused exclusively on vetting, comparing, and verifying Nepal trekking companies.",
    datePublished: "2026-12-25",
    dateModified: "2026-12-25",
  });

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
            <span className="text-white font-medium">Guides</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Agency-Vetting &amp; Contract Guides
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Every guide here serves one job: helping you vet Nepal trekking companies, catch
              hidden exclusions, and confirm safety and legal terms in writing before paying a
              deposit. No generic packing lists or sightseeing filler.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-10 space-y-10">
        {/* 2×2 guide cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <Link
                key={guide.href}
                href={guide.href}
                className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                      <Icon className="w-3.5 h-3.5 text-[#0D6E6E]" aria-hidden="true" />
                      {guide.category}
                    </span>
                    <span className="text-xs text-stone-500 whitespace-nowrap">
                      Updated {guide.updated}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-heading font-bold text-lg sm:text-xl text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors leading-snug">
                      {guide.title}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed">{guide.desc}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E]">
                  Read guide
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </section>

        {/* Dark navy CTA strip */}
        <section className="bg-[#0C1E2E] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-heading font-bold text-xl text-white">
              Ready to put these checks to work?
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Compare shortlisted operators side by side, check official registrations, or generate
              a tailored pre-deposit question list.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/compare/"
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <Scale className="w-4 h-4" aria-hidden="true" />
              Compare operators →
            </Link>
            <Link
              href="/verify/"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Check credentials →
            </Link>
            <Link
              href="/tools/booking-checklist/"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              Build booking checklist →
            </Link>
          </div>
        </section>

        {/* Bottom notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Editorial guides are written independently using public regulations, aviation policies,
            and operator disclosures. No trekking company sponsors these guides.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              Methodology
            </Link>
            <Link
              href="/editorial/independence/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Independence policy
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
