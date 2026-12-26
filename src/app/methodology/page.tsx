import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Methodology & Evaluation Framework — Trekking Companies Nepal",
  description:
    "How Trekking Companies Nepal reviews operators using our 5-state public-record labels, 14-point 2027 standard cost table, and planned 7-pillar TCEI v1.0 framework.",
  alternates: { canonical: "/methodology/" },
};

const PILLARS = [
  {
    name: "Pricing & Commercial Transparency",
    weight: "20%",
    evidence: "14-item cost breakdown, Ramechhap/delay policy, cancellation clarity",
  },
  {
    name: "Safety Protocol & Acclimatization Design",
    weight: "20%",
    evidence: "Mountain-medicine & HRA ascent review, oximeter/oxygen, insurer-first rescue policy",
  },
  {
    name: "Legal Credentials & Institutional Verification",
    weight: "15%",
    evidence: "Public online registries (OCR, TAAN, NMA, NRB FX, RAP) & published office (or intl bonding)",
  },
  {
    name: "Guide Standards & Operational Depth",
    weight: "15%",
    evidence: "Licensing policy, wilderness first-aid training, ratios, operating continuity",
  },
  {
    name: "Public Booking, Contact & Policy Clarity",
    weight: "10%",
    evidence: "Deposit, refund, cancellation, delay & official contact clarity published online",
  },
  {
    name: "Responsible Tourism & Staff Welfare Transparency",
    weight: "10%",
    evidence: "Porter maximum load limit, staff insurance, wage & environmental disclosures",
  },
  {
    name: "Traveler-Fit Flexibility & Honesty",
    weight: "10%",
    evidence: "Honest lodge tiering, deposit terms, solo/female/private trip clarity",
  },
];

const STATUS_LABELS = [
  {
    label: "Verified",
    pillClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    desc: "Matched directly on an official public registry or institutional listing.",
  },
  {
    label: "Company-reported",
    pillClass: "bg-sky-50 text-sky-900 border-sky-200",
    desc: "Published on the operator's own website but not yet matched on an external registry.",
  },
  {
    label: "Not published",
    pillClass: "bg-stone-100 text-stone-600 border-stone-200",
    desc: "Missing from public pages. Shown neutrally — never treated as proof of poor quality.",
  },
  {
    label: "Not applicable",
    pillClass: "bg-stone-100 text-stone-600 border-stone-200",
    desc: "Does not apply to the operator's jurisdiction or business model (e.g., TAAN for overseas brands).",
  },
  {
    label: "Under review",
    pillClass: "bg-amber-50 text-amber-800 border-amber-200",
    desc: "A recent correction or conflicting public source is currently being checked.",
  },
];

export default function MethodologyPage() {
  return (
    <div className="bg-[#FAF8F5]">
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
            <span className="text-white font-medium">Methodology</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Methodology &amp; Evaluation Framework
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              We evaluate trekking companies strictly from observable public records and a
              standardized 2027 cost table — never from scraped star ratings or paid placements.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-10 space-y-10">
        {/* Why no numerical scores yet */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-3">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            Why Phases 1–2 do not publish 0–100 operator scores yet
          </h2>
          <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
            Numerical scores under the{" "}
            <strong className="text-[#0C1E2E]">Trekking Company Evaluation Index (TCEI v1.0)</strong>{" "}
            will launch only in Phase 3 after: (1) one full seasonal public-record refresh cycle,
            and (2) formal Nepal corporate and media legal review. Even then, operators with less
            than <strong className="text-[#0C1E2E]">70% documented core evidence</strong> will
            display neutrally as <em>&ldquo;Insufficient Public Data — Not Numerically Scored.&rdquo;</em>
          </p>
        </section>

        {/* 7-pillar native table */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Planned 7-pillar Phase 3 weighting (TCEI v1.0)
            </h2>
            <p className="text-sm text-stone-600">
              Observable evidence categories reserved for Phase 3 numerical scoring once legal
              review and a full refresh cycle complete.
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[580px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4">Evaluation pillar</th>
                  <th scope="col" className="py-3.5 px-4 text-right whitespace-nowrap">Weight</th>
                  <th scope="col" className="py-3.5 px-4">Primary observable evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {PILLARS.map((p) => (
                  <tr key={p.name} className="bg-white">
                    <td className="py-3.5 px-4 font-semibold text-[#0C1E2E] align-top">
                      {p.name}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#0D6E6E] tabular-nums align-top whitespace-nowrap">
                      {p.weight}
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 leading-relaxed align-top">
                      {p.evidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5-state verification labels */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
              5-state verification labels
            </h2>
            <p className="text-sm text-stone-600">
              Every registration and policy attribute uses one of five clear status pills so
              verified records are never confused with missing or self-reported disclosures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {STATUS_LABELS.map((item) => (
              <div
                key={item.label}
                className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4 space-y-2"
              >
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${item.pillClass}`}
                >
                  {item.label}
                </span>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <Link
              href="/editorial/corrections/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E] hover:underline"
            >
              Submit a factual correction or right-of-reply
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Our methodology is reviewed before each peak booking season. No trekking operator pays
            to alter pricing estimates or verification labels.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link
              href="/editorial/independence/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Independence charter
            </Link>
            <Link href="/research/" className="font-medium text-[#0D6E6E] hover:underline">
              Research studies
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
