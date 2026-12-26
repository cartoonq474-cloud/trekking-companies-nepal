import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CorrectionFormClient } from "@/components/CorrectionFormClient";

export const metadata: Metadata = {
  title: "Submit a Factual Correction or Right of Reply",
  description:
    "Official corrections and operator disclosure portal for Trekking Companies Nepal (5–7 business day verification SLA).",
  alternates: { canonical: "/editorial/corrections/" },
};

export default async function CorrectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const params = await searchParams;
  const initialCompany = typeof params.company === "string" ? params.company : "";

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
            <span className="text-white font-medium">Corrections</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Submit a Factual Correction or Operator Update
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Represent a profiled trekking company or spotted an outdated fact? Share a primary
              source link and our editorial team will verify and log the update within{" "}
              <strong className="text-white">5–7 business days</strong>.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="p-6 bg-white rounded-2xl border border-stone-200 text-sm text-stone-600">
                  Loading form...
                </div>
              }
            >
              <CorrectionFormClient initialCompany={initialCompany} />
            </Suspense>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 space-y-3">
              <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
                What counts as primary evidence?
              </h2>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-600 leading-relaxed">
                {[
                  "Official government or association registry listing (OCR, TAAN, NMA, ATOL, ABTOT).",
                  "Public pricing or package inclusions page on the operator's official domain.",
                  "Published safety, porter welfare, cancellation, or logo trademark notice.",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#0D6E6E] shrink-0 mt-2"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 space-y-2 text-xs text-stone-600">
              <div className="font-heading font-bold text-sm text-[#0C1E2E]">Related policies</div>
              <div className="flex flex-col gap-1.5 pt-1">
                <Link
                  href="/editorial/independence/"
                  className="font-semibold text-[#0D6E6E] hover:underline"
                >
                  Independence Charter →
                </Link>
                <Link
                  href="/methodology/"
                  className="font-semibold text-[#0D6E6E] hover:underline"
                >
                  Methodology &amp; labels →
                </Link>
                <Link
                  href="/editorial/privacy-terms/"
                  className="font-semibold text-[#0D6E6E] hover:underline"
                >
                  Privacy &amp; logo notice →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
