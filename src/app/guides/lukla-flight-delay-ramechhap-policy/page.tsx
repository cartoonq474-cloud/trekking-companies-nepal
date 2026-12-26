import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Scale } from "lucide-react";
import { buildGuideArticleGraph } from "@/lib/schema/jsonLd";

export const metadata: Metadata = {
  title: "Lukla Flight Delay & Ramechhap Transfer Policy Guide (2027)",
  description:
    "How peak-season Ramechhap (Manthali) diversions, Lukla weather delays, buffer days, and helicopter upgrades affect true Everest Base Camp quotes — plus 6 written clauses to confirm.",
  alternates: { canonical: "/guides/lukla-flight-delay-ramechhap-policy/" },
};

const FAQS = [
  {
    question: "Are Ramechhap (Manthali) transfers usually included in advertised EBC package prices?",
    answer:
      "Not consistently. Several direct operators bundle the round-trip shared van or Hiace transfer, while others quote Kathmandu–Lukla flights on paper and charge extra for the 4–5 hour Manthali drive during peak seasons. Our 2027 standard cost table applies a $70 USD round-trip baseline allowance whenever Ramechhap transfer status is excluded or undocumented.",
  },
  {
    question: "Who pays for extra hotel nights and meals if Lukla flights are cancelled for 1–3 days?",
    answer:
      "It varies sharply by contract. Many budget and mid-range quotes pass extra Kathmandu, Ramechhap, or Lukla lodge nights and meals directly onto the trekker, whereas some higher-tier operators absorb 1–2 nights. Always confirm exact liability in writing before sending a deposit.",
  },
  {
    question: "How many buffer days should I build around an Everest Base Camp itinerary?",
    answer:
      "Plan at least 2 dedicated buffer days after your scheduled return flight from Lukla before booking an international departure. Avoid cutting international connections tight during post-monsoon or pre-monsoon cloud buildup.",
  },
];

const CLAUSES = [
  {
    clause: "1. Departure airport & peak-season diversion",
    confirm:
      "Whether peak-season departures (typically Mar–May & Oct–Nov) operate from Kathmandu (TIA) or Ramechhap (Manthali), and the exact departure hour.",
    risk: "Surprise 2:00 AM overland drives and unbudgeted extra vehicle charges.",
  },
  {
    clause: "2. Manthali transfer inclusion & vehicle type",
    confirm:
      "Round-trip shared tourist bus/Hiace vs. private jeep/car, plus whether driver waiting time and tolls are included (2027 standard baseline: $70 USD round-trip).",
    risk: "Add-on fees of $60–$180+ invoiced after booking.",
  },
  {
    clause: "3. Multi-day weather-delay hotel & meal liability",
    confirm:
      "Who pays extra hotel nights and meals in Lukla, Manthali, or Kathmandu if weather grounds fixed-wing flights for 1, 2, or 3+ days.",
    risk: "Unplanned $80–$250/day out-of-pocket costs during extended valley fog.",
  },
  {
    clause: "4. Fixed-wing ticket rebooking & refund rules",
    confirm:
      "Whether the agency handles priority rebooking on alternative airlines and refunds the unused fixed-wing leg if you upgrade to a helicopter.",
    risk: "Double-paying for an unrefunded plane ticket on top of a charter seat.",
  },
  {
    clause: "5. Optional shared helicopter seat terms",
    confirm:
      "Approximate shared-seat upgrade cost, luggage weight limit (typically lower than Twin Otter), and explicit statement that upgrades require your written consent.",
    risk: "Pressure to pay inflated last-minute charter prices at Lukla airport.",
  },
  {
    clause: "6. Buffer day & missed international flight policy",
    confirm:
      "How unused itinerary days shift if you hold 2 buffer days in Kathmandu, and confirmation that international change fees fall under your travel insurance.",
    risk: "Forfeited Kathmandu hotel nights or skipped acclimatization days to catch a flight.",
  },
];

const MORE_GUIDES = [
  {
    title: "How to Choose a Trekking Company",
    desc: "Five practical checks to vet any operator before sending a deposit.",
    href: "/guides/how-to-choose-trekking-company/",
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

export default function LuklaRamechhapGuidePage() {
  const jsonLd = buildGuideArticleGraph({
    slug: "lukla-flight-delay-ramechhap-policy",
    title: "Lukla Flight Delay & Ramechhap Transfer Policy Guide",
    description:
      "Peak-season Ramechhap (Manthali) diversion costs, weather-delay liability, buffer days, and six written clauses to confirm before paying an EBC deposit.",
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
        <div className="tcn-container max-w-4xl pt-8 pb-20 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides/" className="hover:text-white hover:underline">
              Guides
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Lukla Flight Delay &amp; Ramechhap Policy</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Lukla Flight Delay &amp; Ramechhap Transfer Policy Guide
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Two advertised Everest Base Camp quotes can look identical until weather grounds Lukla
              flights or peak-season traffic diverts to Ramechhap (Manthali). Here is how agency
              policies diverge — and the six written clauses to lock down before sending a deposit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Everest logistics</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Updated 25 December 2026</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl pb-14 space-y-10">
        {/* Overlapping 3-column stat ribbon */}
        <section
          aria-label="Key logistics figures"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Manthali overland drive</div>
            <div className="font-heading font-bold text-2xl text-[#0C1E2E] tabular-nums">
              4–5 hrs
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Each way from Kathmandu during peak-season airport diversions.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">2027 standard allowance</div>
            <div className="font-heading font-bold text-2xl text-[#C85A32] tabular-nums">
              ~$70 USD
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Round-trip Ramechhap transfer added when excluded or unlisted.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Recommended buffer</div>
            <div className="font-heading font-bold text-2xl text-[#0D6E6E] tabular-nums">
              2 days
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Cushion between your scheduled Lukla return and international flight.
            </p>
          </div>
        </section>

        {/* Explainer */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-3 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            Why peak-season Ramechhap diversions change your quote
          </h2>
          <p>
            To ease congestion at Kathmandu&rsquo;s Tribhuvan International Airport (TIA),
            Nepal&rsquo;s civil aviation authorities routinely reroute high-season Lukla fixed-wing
            flights to <strong className="text-[#0C1E2E]">Manthali Airport in Ramechhap</strong>.
            The short mountain flight still operates, but you add a 4–5 hour overland drive each way
            — often leaving Kathmandu around 1:00–2:30 AM.
          </p>
          <p>
            When comparing trekking agencies, never assume &ldquo;Kathmandu–Lukla–Kathmandu flights
            included&rdquo; automatically covers the overland Manthali transfer. In our{" "}
            <Link href="/methodology/" className="text-[#0D6E6E] font-semibold hover:underline">
              2027 14-point cost table
            </Link>
            , domestic flights carry a <strong className="text-[#0C1E2E]">$430 USD</strong> baseline
            allowance and Ramechhap round-trip transfers add a separate{" "}
            <strong className="text-[#0C1E2E]">$70 USD</strong> allowance whenever an agency
            excludes or fails to list them.
          </p>
        </section>

        {/* 6 clauses native HTML table */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
            6 written clauses to confirm before paying your deposit
          </h2>
          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4 w-[28%]">Clause</th>
                  <th scope="col" className="py-3.5 px-4 w-[44%]">What to confirm in writing</th>
                  <th scope="col" className="py-3.5 px-4 w-[28%]">Unwritten risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {CLAUSES.map((row) => (
                  <tr key={row.clause} className="bg-white">
                    <td className="py-3.5 px-4 font-semibold text-[#0C1E2E] align-top leading-snug">
                      {row.clause}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 leading-relaxed align-top">
                      {row.confirm}
                    </td>
                    <td className="py-3.5 px-4 text-[#9A3D1D] bg-orange-50/45 text-xs leading-relaxed align-top">
                      {row.risk}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Shared helicopter note */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-2.5 text-sm text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            Shared helicopter upgrade reality check
          </h2>
          <p>
            If fog traps fixed-wing planes in Lukla or Manthali for multiple days, agencies
            typically offer an optional shared helicopter seat back to Kathmandu (or vice versa).
            Treat any helicopter seat strictly as an{" "}
            <strong className="text-[#0C1E2E]">optional passenger-approved upgrade</strong>: confirm
            seat pricing before boarding, ask whether unused fixed-wing fare credit applies, and
            note that most standard travel-insurance policies do not reimburse convenience upgrades
            caused purely by weather delays unless trip-interruption wording explicitly covers it.
          </p>
        </section>

        {/* Split FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Common questions
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Quick answers on Ramechhap transfers, delay hotel costs, and buffer days.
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
            href="/best/everest-base-camp/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Compare EBC operators
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/compare/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <Scale className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
            Open side-by-side comparator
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
            Editorial guides are written independently using public regulations and aviation
            guidance. No trekking company sponsors this guide.
          </p>
          <Link href="/editorial/independence/" className="font-medium text-[#0D6E6E] hover:underline shrink-0">
            Independence policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
