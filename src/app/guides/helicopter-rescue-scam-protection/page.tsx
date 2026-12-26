import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { buildGuideArticleGraph } from "@/lib/schema/jsonLd";

export const metadata: Metadata = {
  title: "Helicopter Rescue Scam Protection for Nepal Trekkers (2027)",
  description:
    "How documented helicopter-rescue insurance fraud works in Nepal, red flags vs. good-practice agency protocols, and 5 steps to protect yourself before booking a trekking company.",
  alternates: { canonical: "/guides/helicopter-rescue-scam-protection/" },
};

const FAQS = [
  {
    question: "Should I send my full travel-insurance policy PDF to my trekking agency on day one?",
    answer:
      "Confirm your policy number, insurer 24/7 emergency hotline, and that your policy covers high-altitude trekking up to your route's max elevation. Avoid needlessly sharing maximum payout caps or blank-check pre-authorization documents before any emergency occurs.",
  },
  {
    question: "Who should authorize a helicopter evacuation for mild altitude symptoms?",
    answer:
      "For non-life-threatening symptoms where you can still speak and walk, call your insurer's 24/7 medical assistance desk directly before signing any helicopter charter or hospital transfer. Only skip pre-authorization during an immediate life-threatening emergency (e.g., suspected HACE/HAPE or incapacity).",
  },
  {
    question: "Where can I get an independent altitude assessment in the Everest region?",
    answer:
      "The Himalayan Rescue Association (HRA) operates independent seasonal aid posts at Pheriche and Machermo staffed by qualified mountain doctors who are independent from commercial trekking agencies.",
  },
];

const PROTOCOL_MATRIX = [
  {
    signal: "Handling mild AMS (headache, nausea)",
    redFlag:
      "Immediate push for helicopter charter without checking pulse oximetry, rest/descent option, or insurer approval.",
    goodPractice:
      "Monitors symptoms, halts ascent or descends on foot with a guide, and recommends independent clinic evaluation first.",
  },
  {
    signal: "Insurance communication",
    redFlag:
      "Pressures trekkers to sign blank charter forms or refuses to let you call your insurer's emergency line directly.",
    goodPractice:
      "Contacts insurer's 24/7 assistance desk immediately (when safe to do so) and shares medical notes transparently.",
  },
  {
    signal: "Flight billing & shared rescues",
    redFlag:
      "Loads multiple trekkers on one shuttle flight while issuing separate full-charter invoices to each insurer.",
    goodPractice:
      "Issues transparent flight manifests and itemizes actual charter share directly with the assistance provider.",
  },
  {
    signal: "Hospital & clinic referrals",
    redFlag:
      "Insists on flying straight to a single private Kathmandu hospital for routine mild symptoms.",
    goodPractice:
      "Uses independent trail posts (e.g., HRA Pheriche/Machermo) first and follows insurer-directed hospital routing.",
  },
  {
    signal: "Subcontracting accountability",
    redFlag:
      "Overseas broker or WhatsApp agent refuses to identify the licensed Kathmandu company employing your guide.",
    goodPractice:
      "Clearly discloses legal OCR entity, TAAN/NMA membership, and direct operational responsibility in writing.",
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
    title: "Mandatory Guide & Solo Manaslu Rules",
    desc: "Region-by-region permit rules and Nepal's March 2026 solo RAP reform.",
    href: "/guides/mandatory-guide-solo-manaslu-rules/",
  },
];

export default function HelicopterRescueGuidePage() {
  const jsonLd = buildGuideArticleGraph({
    slug: "helicopter-rescue-scam-protection",
    title: "Helicopter Rescue Scam Protection for Nepal Trekkers",
    description:
      "Documented rescue-fraud mechanics, red flags vs. good-practice agency protocols, and five concrete protection steps before booking a Nepal trekking operator.",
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
            <span className="text-white font-medium">Helicopter Rescue Scam Protection</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Helicopter Rescue Scam Protection for Nepal Trekkers
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Genuine high-altitude helicopter evacuations save lives in Nepal — and reputable
              operators execute them properly. However, law-enforcement investigations (including
              Central Investigation Bureau crackdowns) have documented recurring insurance-billing
              fraud loops involving unnecessary flights and multi-billed shuttles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Safety &amp; fraud prevention</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Updated 25 December 2026</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-10">
        {/* How fraud loops work */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-3 text-sm text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            How documented rescue-fraud loops work
          </h2>
          <p>
            In publicly reported investigations by Nepal authorities and international insurers,
            fraudulent rescues typically follow a predictable chain rather than a single actor:
          </p>
          <ul className="space-y-2 pt-1">
            {[
              {
                lead: "Mild-AMS panic escalation:",
                rest: "Ordinary fatigue, food-borne stomach upset, or mild treatable headache is framed as urgent altitude collapse requiring immediate airlift.",
              },
              {
                lead: "Shuttle multi-billing:",
                rest: "Several insured trekkers are grouped onto one shared helicopter descent while separate full-charter invoices are submitted to different insurers.",
              },
              {
                lead: "Complicit clinic & hospital kickbacks:",
                rest: "Unnecessary multi-day admissions in private Kathmandu hospitals inflate claims far beyond a standard consultation.",
              },
              {
                lead: "Opaque subcontracting commissions:",
                rest: "Unverified middlemen or brokers take commissions between tour sellers, local fixers, and charter desks — making accountability hard to trace.",
              },
            ].map((item) => (
              <li key={item.lead} className="flex items-start gap-2.5">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#C85A32] shrink-0 mt-2"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#0C1E2E]">{item.lead}</strong> {item.rest}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-stone-500 pt-1">
            Note: We never allege misconduct by specific operators without authoritative public
            rulings.
          </p>
        </section>

        {/* Native HTML protocol comparison table */}
        <section className="space-y-4">
          <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
            Red flags vs. good-practice evacuation protocols
          </h2>
          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4 w-[24%]">Protocol area</th>
                  <th scope="col" className="py-3.5 px-4 w-[38%]">Red flag</th>
                  <th scope="col" className="py-3.5 px-4 w-[38%]">Good-practice standard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {PROTOCOL_MATRIX.map((row) => (
                  <tr key={row.signal} className="bg-white">
                    <td className="py-3.5 px-4 font-semibold text-[#0C1E2E] align-top leading-snug">
                      {row.signal}
                    </td>
                    <td className="py-3.5 px-4 text-[#9A3D1D] bg-orange-50/45 leading-relaxed align-top">
                      {row.redFlag}
                    </td>
                    <td className="py-3.5 px-4 text-emerald-900 bg-emerald-50/50 leading-relaxed align-top">
                      {row.goodPractice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5 practical protection steps */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-4">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            5 practical protection steps before you trek
          </h2>
          <ol className="space-y-3 text-sm text-stone-700 leading-relaxed">
            {[
              {
                num: "1",
                content: (
                  <>
                    <strong className="text-[#0C1E2E]">Verify insurer altitude limits yourself:</strong>{" "}
                    Confirm your policy covers helicopter search-and-rescue up to your trek&rsquo;s
                    peak altitude (e.g., 5,500m+ for Everest Base Camp / Thorong La) without
                    broadcasting your maximum payout limit to intermediaries.
                  </>
                ),
              },
              {
                num: "2",
                content: (
                  <>
                    <strong className="text-[#0C1E2E]">Save your insurer&rsquo;s 24/7 hotline offline:</strong>{" "}
                    For any non-incapacitated illness, call your insurer&rsquo;s medical desk
                    directly before signing a charter authorization form.
                  </>
                ),
              },
              {
                num: "3",
                content: (
                  <>
                    <strong className="text-[#0C1E2E]">Know independent mountain clinics:</strong>{" "}
                    In the Everest region, the Himalayan Rescue Association (HRA) operates
                    independent aid posts at <strong className="text-[#0C1E2E]">Pheriche</strong>{" "}
                    and <strong className="text-[#0C1E2E]">Machermo</strong>.
                  </>
                ),
              },
              {
                num: "4",
                content: (
                  <>
                    <strong className="text-[#0C1E2E]">Verify legal registration first:</strong>{" "}
                    Check OCR corporate registration and active TAAN/NMA listings using our{" "}
                    <Link
                      href="/verify/how-to-verify/"
                      className="text-[#0D6E6E] font-semibold hover:underline"
                    >
                      official registry playbook
                    </Link>
                    . Avoid WhatsApp-only sellers who cannot name their licensed Nepal entity.
                  </>
                ),
              },
              {
                num: "5",
                content: (
                  <>
                    <strong className="text-[#0C1E2E]">Favor acclimatization over speed:</strong>{" "}
                    Rushed itineraries create the exact altitude emergencies scammers exploit.
                    Review our{" "}
                    <Link
                      href="/methodology/"
                      className="text-[#0D6E6E] font-semibold hover:underline"
                    >
                      acclimatization pacing standards
                    </Link>{" "}
                    before choosing the cheapest itinerary.
                  </>
                ),
              },
            ].map((step) => (
              <li key={step.num} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#0C1E2E] text-white text-xs font-heading font-bold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {step.num}
                </span>
                <span>{step.content}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Split FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Common questions
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              What to share with operators, when to call your insurer, and where to get independent
              medical advice.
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
            href="/verify/how-to-verify/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Open registry playbook
          </Link>
          <Link
            href="/companies/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Browse reviewed companies
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
            Safety guidance reflects publicly reported enforcement actions and standard travel
            insurance practices. In a life-threatening emergency, prioritize immediate medical
            evacuation.
          </p>
          <Link href="/editorial/independence/" className="font-medium text-[#0D6E6E] hover:underline shrink-0">
            Independence policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
