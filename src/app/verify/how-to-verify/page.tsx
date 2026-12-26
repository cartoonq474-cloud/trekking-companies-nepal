import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Scale, ShieldCheck } from "lucide-react";
import { loadDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "How to Verify a Nepal Trekking Agency — Official Registry Playbook",
  description:
    "Step-by-step guide to verifying trekking agency licenses and memberships in Nepal via OCR CAMIS, TAAN, NMA, NRB FX, Department of Immigration RAP, and DoT.",
  alternates: { canonical: "/verify/how-to-verify/" },
};

const RULES = [
  "Request the exact legal name, OCR registration number, PAN/VAT, and active TAAN ID — avoid evasive operators.",
  "Confirm whether the company runs its own Nepal ground operations or subcontracts to a local Kathmandu partner agency.",
  "Do not share your full travel-insurance policy limits on day one; always call your insurer's emergency desk directly before boarding a non-incapacitated helicopter evacuation.",
  "In the Everest region, consult independent clinics such as the Himalayan Rescue Association (HRA) in Pheriche or Machermo when uncertain about mild altitude symptoms.",
  "Clarify in writing who pays extra Lukla or Kathmandu hotel nights if flights cancel due to weather.",
];

export default function HowToVerifyPage() {
  const { authorities } = loadDataset();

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
            <Link href="/verify/" className="hover:text-white hover:underline">
              Verify
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">How to Verify</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              How to Verify a Nepal Trekking Agency Before Paying a Deposit
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Follow this 5-point verification workflow to confirm an operator holds valid
              registration and operates from a real physical office — protecting yourself against
              informal brokers, subcontracting surprises, and rescue-billing risks.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-10 space-y-10">
        {/* Official Registry Table (required native <table>) */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Official verification registries ({authorities.length})
            </h2>
            <p className="text-sm text-stone-600">
              Cross-check company names, registration IDs, and consumer-protection listings directly
              on each authority&rsquo;s official portal.
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4">Authority</th>
                  <th scope="col" className="py-3.5 px-4">Jurisdiction</th>
                  <th scope="col" className="py-3.5 px-4">What it verifies</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Official portal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {authorities.map((auth) => (
                  <tr key={auth.id} className="bg-white">
                    <td className="py-3.5 px-4 font-semibold text-[#0C1E2E] align-top">
                      {auth.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-500 align-top whitespace-nowrap">
                      {auth.jurisdiction}
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 leading-relaxed align-top">
                      {auth.lookupNotes}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap align-top">
                      <a
                        href={auth.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E] hover:underline"
                      >
                        Open
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Practical Anti-Fraud & Safety Rules */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-4">
          <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
            Practical anti-fraud &amp; safety rules before sending funds
          </h2>
          <ol className="space-y-3 text-sm text-stone-700 leading-relaxed">
            {RULES.map((rule, idx) => (
              <li key={rule} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#0C1E2E] text-white text-xs font-heading font-bold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Pill CTA Strip */}
        <div className="flex flex-wrap gap-3">
          <Link
            href="/verify/"
            className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Open Credential Checker →
          </Link>
          <Link
            href="/companies/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            Browse all companies
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            href="/compare/"
            className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            <Scale className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
            Compare side by side
          </Link>
        </div>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Registry links are provided for independent checking. Confirm live status directly with
            official authorities before transferring deposits.
          </p>
          <Link
            href="/editorial/independence/"
            className="font-medium text-[#0D6E6E] hover:underline shrink-0"
          >
            Independence policy
          </Link>
        </footer>
      </div>
    </div>
  );
}
