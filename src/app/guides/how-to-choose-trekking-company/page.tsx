import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Scale, ShieldCheck } from "lucide-react";
import { buildGuideArticleGraph } from "@/lib/schema/jsonLd";

export const metadata: Metadata = {
  title: "How to Choose a Trekking Company in Nepal (2027 Guide)",
  description:
    "Decision framework for vetting Nepal trekking operators across true all-in pricing, Ramechhap delay policies, acclimatization rest days, and staff welfare.",
  alternates: { canonical: "/guides/how-to-choose-trekking-company/" },
};

const STEPS = [
  {
    num: "1",
    title: "Separate direct Nepal operators from overseas brands",
    body: "Many overseas brands subcontract ground execution to local Kathmandu partner agencies — adding $1,500–$3,500 for home-country marketing and legal protection (such as UK ATOL). Decide explicitly whether you want foreign consumer bonding or direct local value.",
  },
  {
    num: "2",
    title: "Adjust every quote to true all-in cost",
    body: "Ask line by line about Ramechhap/Manthali transfers, daily trail meals, hot showers, Wi-Fi, charging, safe drinking water, single supplements, and customary 10–15% guide and porter tips before comparing headline totals.",
  },
  {
    num: "3",
    title: "Check acclimatization pacing, not just total days",
    body: "On Everest Base Camp, avoid rushed schedules lacking dedicated rest days at Namche Bazaar and Dingboche. Standard mountain-medicine guidance calls for at least 12 days and 2 acclimatization rest days on EBC.",
  },
  {
    num: "4",
    title: "Confirm written flight-delay and evacuation terms",
    body: "Get clarity in writing on who covers extra mountain or Kathmandu hotel nights during Lukla weather delays, and confirm your agency follows an insurer-first helicopter evacuation escalation procedure.",
  },
  {
    num: "5",
    title: "Verify official registrations and staff welfare",
    body: "Check OCR company registration, active TAAN or NMA listings, and written confirmation of porter maximum load limits (20–25 kg) plus guide and porter medical and evacuation insurance.",
  },
];

const MORE_GUIDES = [
  {
    title: "Lukla Flight Delay & Ramechhap Policy",
    desc: "Diversion fees, weather-delay liability, and six clauses to confirm in writing.",
    href: "/guides/lukla-flight-delay-ramechhap-policy/",
  },
  {
    title: "Helicopter Rescue Scam Protection",
    desc: "Documented rescue-fraud red flags vs. good-practice evacuation protocols.",
    href: "/guides/helicopter-rescue-scam-protection/",
  },
  {
    title: "Mandatory Guide & Solo Manaslu Rules",
    desc: "Region-by-region permit rules and Nepal's March 2026 solo RAP reform.",
    href: "/guides/mandatory-guide-solo-manaslu-rules/",
  },
];

export default function HowToChooseGuidePage() {
  const jsonLd = buildGuideArticleGraph({
    slug: "how-to-choose-trekking-company",
    title: "How to Choose a Trekking Company in Nepal",
    description:
      "Decision framework for vetting Nepal trekking operators across true all-in pricing, Ramechhap delay policies, acclimatization rest days, and staff welfare.",
    datePublished: "2026-12-23",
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
        <div className="tcn-container max-w-4xl pt-8 pb-14 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides/" className="hover:text-white hover:underline">
              Guides
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">How to Choose a Trekking Company</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              How to Choose a Trekking Company in Nepal
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Ignore generic &ldquo;Top 10&rdquo; agency lists and inflated star ratings. Evaluate
              any shortlisted Nepal trekking operator across these five concrete checks before
              paying a deposit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Core framework</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Updated 25 December 2026</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-10">
        {/* 5 numbered cards */}
        <section className="space-y-4">
          {STEPS.map((step) => (
            <article
              key={step.num}
              className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 flex items-start gap-4 sm:gap-5"
            >
              <span className="w-9 h-9 rounded-full bg-[#0C1E2E] text-white font-heading font-bold text-sm inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {step.num}
              </span>
              <div className="space-y-1.5">
                <h2 className="font-heading font-bold text-lg text-[#0C1E2E] leading-snug">
                  {step.title}
                </h2>
                <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">{step.body}</p>
              </div>
            </article>
          ))}
        </section>

        {/* Pre-deposit checklist callout */}
        <section className="bg-[#0C1E2E] text-white rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-heading font-bold text-lg text-white">
              Turn these five checks into an email checklist
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Generate a tailored list of pre-deposit questions for your exact route and travel
              style, ready to copy into email or WhatsApp.
            </p>
          </div>
          <Link
            href="/tools/booking-checklist/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shrink-0"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            Build checklist →
          </Link>
        </section>

        {/* Action bar */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/compare/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <Scale className="w-4 h-4" aria-hidden="true" />
            Compare shortlisted operators →
          </Link>
          <Link
            href="/verify/how-to-verify/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
            Open registry playbook
          </Link>
        </div>

        {/* More vetting guides */}
        <section className="space-y-4 pt-2">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">More vetting guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MORE_GUIDES.map((g) => (
              <Link
                key={g.href}
                href={g.href}
                className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="font-heading font-bold text-sm sm:text-base text-[#0C1E2E] group-hover:text-[#0D6E6E] leading-snug">
                    {g.title}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{g.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E]">
                  Read guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Editorial guides are written independently using public records and industry rules. No
            trekking company pays for placement or favorable recommendations.
          </p>
          <Link href="/editorial/independence/" className="font-medium text-[#0D6E6E] hover:underline shrink-0">
            Independence policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
