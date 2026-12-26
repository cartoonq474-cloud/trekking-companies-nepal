import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { buildGuideArticleGraph } from "@/lib/schema/jsonLd";

export const metadata: Metadata = {
  title: "Mandatory Guide, Solo Trekker & Manaslu RAP Rules (2026–2027)",
  description:
    "Region-by-region Nepal trekking permit and guide rules for ACAP, Langtang, Everest/Khumbu, and Restricted Areas — including the March 2026 solo Manaslu RAP reform.",
  alternates: { canonical: "/guides/mandatory-guide-solo-manaslu-rules/" },
};

const FAQS = [
  {
    question: "Can a solo foreign trekker legally hike the Manaslu Circuit without a second trekker?",
    answer:
      "Yes — following Nepal's March 2026 policy update, solo foreign trekkers can apply for Restricted Area Permits (RAP) individually instead of paying for a second dummy permit. Hiring a government-licensed trekking guide through a registered Nepal trekking agency remains strictly compulsory.",
  },
  {
    question: "Do Nepal trekking companies need special authorization for Manaslu Circuit?",
    answer:
      "Yes. Restricted Area Permits (Manaslu, Upper Mustang, Tsum Valley, Nar Phu, etc.) can only be processed by a Nepal-registered trekking agency through the Department of Immigration online portal — individual trekkers cannot walk in and self-issue them.",
  },
  {
    question: "Why do advertised permit prices differ for SAARC vs. non-SAARC nationals?",
    answer:
      "Nepal sets separate statutory entry fees for SAARC nationals and other international visitors across national parks and conservation areas. Our 2027 standard cost table displays international (non-SAARC) statutory fees by default and tracks SAARC baselines separately.",
  },
];

const REGION_MATRIX = [
  {
    region: "Annapurna (ACAP) & Langtang NP",
    permits: "ACAP / Langtang NP entry + TIMS equivalent",
    guideRule: "Strict mandatory-guide enforcement at QR checkpoints.",
    soloStatus: "Solo traveler allowed with a licensed guide hired via a registered agency.",
    baselineIntl: "$38 USD",
  },
  {
    region: "Everest / Khumbu Region",
    permits: "Sagarmatha NP entry + Khumbu Pasang Lhamu local permit",
    guideRule:
      "Local municipal rule differs from national TIMS; verify current checkpoint notice and insurer terms.",
    soloStatus: "Confirm whether your travel insurance requires a licensed guide before booking solo.",
    baselineIntl: "$45 USD",
  },
  {
    region: "Manaslu Circuit & Restricted Areas (RAP)",
    permits: "Manaslu RAP + MCAP + ACAP (seasonal rates apply)",
    guideRule: "Strictly compulsory government-licensed guide through a registered agency.",
    soloStatus:
      "March 2026 reform allows solo RAP applications (2-trekker minimum removed); guide still mandatory.",
    baselineIntl: "$140 USD peak",
  },
];

const MORE_GUIDES = [
  {
    title: "How to Choose a Trekking Company",
    desc: "Five practical checks to vet any operator before sending a deposit.",
    href: "/guides/how-to-choose-trekking-company/",
  },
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
];

export default function MandatoryGuideSoloManasluPage() {
  const jsonLd = buildGuideArticleGraph({
    slug: "mandatory-guide-solo-manaslu-rules",
    title: "Mandatory Guide, Solo Trekker & Manaslu RAP Rules (2026–2027)",
    description:
      "Region-by-region Nepal guide and permit matrix covering ACAP, Langtang, Everest/Khumbu, and Restricted Areas after Nepal's March 2026 solo RAP reform.",
    datePublished: "2026-12-25",
    dateModified: "2026-12-25",
    faqs: FAQS,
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
            <span className="text-white font-medium">Mandatory Guide &amp; Solo Manaslu Rules</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Mandatory Guide, Solo Trekker &amp; Manaslu RAP Rules
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Permit and guide rules in Nepal are not uniform across every valley — and online forum
              threads routinely confuse outdated 2023 rules with Nepal&rsquo;s{" "}
              <strong className="text-white">March 2026 Restricted Area Permit (RAP) reform</strong>.
              Check this table before choosing an agency or budgeting permits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Permits &amp; compliance</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Updated 25 December 2026</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-10">
        {/* Region-by-region native HTML table */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
            Region-by-region permit &amp; guide matrix
          </h2>
          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4 w-[22%]">Region</th>
                  <th scope="col" className="py-3.5 px-4 w-[22%]">Required permits</th>
                  <th scope="col" className="py-3.5 px-4 w-[21%]">Guide rule</th>
                  <th scope="col" className="py-3.5 px-4 w-[23%]">Solo status</th>
                  <th scope="col" className="py-3.5 px-4 text-right whitespace-nowrap">
                    2027 intl fee
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {REGION_MATRIX.map((row) => (
                  <tr key={row.region} className="bg-white">
                    <td className="py-3.5 px-4 font-semibold text-[#0C1E2E] align-top leading-snug">
                      {row.region}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                      {row.permits}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                      {row.guideRule}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                      {row.soloStatus}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#0C1E2E] align-top whitespace-nowrap tabular-nums">
                      {row.baselineIntl}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* International vs SAARC note + vetting takeaways */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 space-y-2.5 text-sm text-stone-600 leading-relaxed">
            <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
              International vs. SAARC permit fees
            </h2>
            <p>
              Department of National Parks and Wildlife Conservation (DNPWC), ACAP, and
              Immigration fees differentiate between{" "}
              <strong className="text-[#0C1E2E]">international (non-SAARC)</strong> and{" "}
              <strong className="text-[#0C1E2E]">SAARC-national</strong> trekkers. For like-for-like
              comparisons, our 2027 standard table applies non-SAARC statutory fees ($45 EBC, $38
              ACAP/Langtang, $140 Manaslu peak) while tracking SAARC rates separately ($35 EBC, $18
              ACAP/AC, $20 Langtang, $110 Manaslu).
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 space-y-3 text-sm text-stone-600 leading-relaxed">
            <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
              What to confirm when vetting an agency
            </h2>
            <ul className="space-y-2">
              {[
                {
                  lead: "Manaslu Circuit:",
                  rest: "Confirm in writing that the agency files directly via the Immigration RAP portal under your single name — no legacy 'second ghost permit' markup.",
                },
                {
                  lead: "Solo & women trekkers:",
                  rest: "Check whether a dedicated licensed guide (or confirmed female guide option) is included without surprise single-room surcharges.",
                },
                {
                  lead: "Official receipts:",
                  rest: "Never pay cash for permits to an unlicensed freelancer who cannot issue official Immigration or ACAP receipts.",
                },
              ].map((item) => (
                <li key={item.lead} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0D6E6E] shrink-0 mt-2"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="text-[#0C1E2E]">{item.lead}</strong> {item.rest}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Split FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Common questions
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Clarifying solo Manaslu rules, agency filing requirements, and nationality tiers.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-3">
            {FAQS.map((faq, idx) => (
              <details
                key={faq.question}
                open={idx === 0}
                className="bg-white border border-stone-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] group"
              >
                <summary className="font-heading font-bold text-sm sm:text-base text-[#0C1E2E] cursor-pointer list-none flex items-center justify-between gap-3">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#0D6E6E] shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-sm text-stone-600 leading-relaxed mt-3">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Action bar */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/best/manaslu-circuit/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Manaslu operators
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/best/solo-travelers/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Solo-friendly operators
          </Link>
          <Link
            href="/best/women-travelers/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Women-led &amp; female guides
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
            Permit rules change periodically. Confirm current statutory rates and guide mandates
            with official Nepal tourism notices prior to departure.
          </p>
          <Link href="/editorial/independence/" className="font-medium text-[#0D6E6E] hover:underline shrink-0">
            Independence policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
