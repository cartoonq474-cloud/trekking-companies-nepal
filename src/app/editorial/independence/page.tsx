import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Editorial Independence Charter — Trekking Companies Nepal",
  description:
    "Our four non-negotiable editorial independence guardrails separating factual evaluations from commercial activity.",
  alternates: { canonical: "/editorial/independence/" },
};

const GUARDRAILS = [
  {
    num: "1",
    title: "No paid rankings or placements",
    body: "No operator can pay to enter recommendations, raise future scores, alter standard cost estimates, or hide documented limitations.",
  },
  {
    num: "2",
    title: "Clear record separation",
    body: "Automated public registry listings (Tier 1) are visually separated from independently checked full operator profiles (Tier 2).",
  },
  {
    num: "3",
    title: "Mandatory provenance & right of reply",
    body: "Every factual attribute cites its source type and check date. Any operator can submit primary-sourced corrections reviewed within 5–7 business days.",
  },
];

export default function IndependenceCharterPage() {
  return (
    <div className="bg-[#FAF8F5]">
      {/* Dark navy hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-4xl pt-8 pb-12 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">Editorial</span>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Independence</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Editorial Independence Charter
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Four binding guardrails that separate factual operator research from any commercial
              relationship.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-8">
        <section className="space-y-4">
          {GUARDRAILS.map((item) => (
            <article
              key={item.num}
              className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 flex items-start gap-4 sm:gap-5"
            >
              <span className="w-9 h-9 rounded-full bg-[#0C1E2E] text-white font-heading font-bold text-sm inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {item.num}
              </span>
              <div className="space-y-1.5">
                <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">{item.title}</h2>
                <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">{item.body}</p>
              </div>
            </article>
          ))}

          <article className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 flex items-start gap-4 sm:gap-5">
            <span className="w-9 h-9 rounded-full bg-[#0C1E2E] text-white font-heading font-bold text-sm inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              4
            </span>
            <div className="space-y-1.5">
              <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
                Conflict-of-interest disclosure
              </h2>
              <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
                Founders and contributors declare zero ownership stake in any profiled trekking
                agency. Any future commercial placement must be visibly labeled and qualified with{" "}
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                  rel=&quot;sponsored&quot;
                </span>
                .
              </p>
            </div>
          </article>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/methodology/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Read methodology
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/editorial/corrections/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Corrections &amp; right of reply
          </Link>
          <Link
            href="/editorial/privacy-terms/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Privacy &amp; terms
          </Link>
        </div>
      </div>
    </div>
  );
}
