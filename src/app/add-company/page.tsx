import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { AddCompanyFormClient } from "@/components/AddCompanyFormClient";
import { loadDataset } from "@/lib/data/repository";

export const metadata: Metadata = {
  title: "Add Your Trekking Company — Free Moderated Listing",
  description:
    "Submit a Nepal or international trekking company for free inclusion in Trekking Companies Nepal. Reviewed by quality raters before automatic publication.",
  alternates: { canonical: "/add-company/" },
};

export default function AddCompanyPage() {
  const dataset = loadDataset();
  const routes = dataset.routes.map((r) => ({ slug: r.slug, name: r.name }));

  return (
    <div className="bg-[#FAF8F5]">
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl py-8 sm:py-11 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/companies/" className="hover:text-white hover:underline">
              Companies
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Add your company</span>
          </nav>

          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight">
            Add your trekking company
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            Free, no account required. Submit your agency details for our quality raters to review —
            once approved, your profile publishes automatically into the directory, credential
            checker, and review picker.
          </p>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <AddCompanyFormClient routes={routes} />
        </div>

        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4">
            <div className="flex items-center gap-2 font-heading font-bold text-base text-[#0C1E2E]">
              <ShieldCheck className="w-5 h-5 text-[#0D6E6E]" />
              How approval works
            </div>
            <ol className="space-y-3 text-sm text-slate-700 leading-relaxed list-decimal list-inside">
              <li>Submit factual company details and optional public registration numbers.</li>
              <li>A TCN quality rater verifies the website and checks submitted public records.</li>
              <li>
                Once approved, your profile goes live automatically under{" "}
                <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">/companies/</code>.
              </li>
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-3">
            <h2 className="font-heading font-bold text-sm text-[#0C1E2E]">
              Independence charter
            </h2>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Free to be listed — zero sponsorship or listing fees.</span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Self-reported registrations are clearly labeled until verified.</span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Already listed and need a factual update?{" "}
                  <Link href="/editorial/corrections/" className="text-[#0D6E6E] font-medium hover:underline">
                    Use Corrections →
                  </Link>
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
