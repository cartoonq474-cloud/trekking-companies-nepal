import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Data Sourcing, Privacy & Terms of Use",
  description:
    "How Trekking Companies Nepal handles public corporate records under Nepal's Privacy Act 2075 and respects third-party terms.",
  alternates: { canonical: "/editorial/privacy-terms/" },
};

export default function PrivacyTermsPage() {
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
            <span className="text-white font-medium">Privacy &amp; Terms</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Data Sourcing, Privacy &amp; Terms
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              How we compile public business records responsibly, respect third-party terms, and
              identify operator trademarks.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-5">
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-2 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            Organization-level business data only
          </h2>
          <p>
            In compliance with Nepal&rsquo;s <em>Privacy Act, 2075 (2018)</em>, Trekking Companies
            Nepal compiles strictly publicly available corporate and commercial records — legal
            entity names, official commercial office addresses, registry IDs, published packages,
            and public policies. We do not publish private phone numbers, personal emails,
            residential addresses, or non-consensual personal staff or guide profiles.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-2 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            No scraping of review platforms
          </h2>
          <p>
            We do not scrape or republish third-party review text or star ratings from Tripadvisor,
            Google, TourRadar, or ExpedReview. External links are provided neutrally for
            independent cross-checking.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-2 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">Informational notice</h2>
          <p>
            Estimated all-in price comparisons are analytical benchmarks based on dated public
            disclosures and versioned 2027 route allowances. Always confirm final binding terms
            directly with your chosen licensed operator before booking.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-2 text-sm sm:text-[15px] text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            Company logos &amp; trademarks
          </h2>
          <p>
            Operator logos displayed for identification belong to their respective owners and do not
            imply endorsement, sponsorship, or partnership with Trekking Companies Nepal. If you
            represent a listed company and would like a logo updated or removed, please contact us
            through our{" "}
            <Link
              href="/editorial/corrections/"
              className="text-[#0D6E6E] font-semibold hover:underline"
            >
              corrections form
            </Link>
            .
          </p>
        </section>

        <div className="flex flex-wrap gap-4 pt-3 text-sm font-semibold">
          <Link href="/editorial/independence/" className="text-[#0D6E6E] hover:underline">
            Independence Charter →
          </Link>
          <Link href="/methodology/" className="text-[#0D6E6E] hover:underline">
            Methodology →
          </Link>
          <Link href="/about/" className="text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline">
            About TCN →
          </Link>
        </div>
      </div>
    </div>
  );
}
