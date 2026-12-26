import type { Metadata } from "next";
import Link from "next/link";
import { BookingChecklistClient } from "@/components/BookingChecklistClient";
import { buildBreadcrumbNode } from "@/lib/schema/jsonLd";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Booking Due Diligence Checklist for Nepal Trekking Companies",
  description:
    "Generate a tailored pre-deposit vetting checklist for Everest Base Camp, Manaslu Circuit, Annapurna, or Langtang — then copy questions directly for email or WhatsApp.",
  alternates: { canonical: "/tools/booking-checklist/" },
};

export default function BookingChecklistPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/tools/booking-checklist/#app`,
        url: `${siteUrl}/tools/booking-checklist/`,
        name: "Booking Due Diligence Checklist for Nepal Trekking Companies",
        applicationCategory: "TravelApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${siteUrl}/#tcn-org` },
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Booking Due Diligence Checklist", url: "/tools/booking-checklist/" },
      ]),
    ],
  };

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
        <div className="tcn-container max-w-4xl pt-8 pb-12 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-300">Tools</span>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Booking Checklist</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Booking Due Diligence Checklist
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Customize your route, operator type, and traveler profile to build a concrete list of
              clauses to confirm in writing <strong className="text-white">before</strong> sending a
              trekking deposit.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-10 space-y-10">
        <BookingChecklistClient />

        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 space-y-3 text-sm text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
            Core non-negotiables for every trek
          </h2>
          <ul className="space-y-2">
            {[
              "Never pay deposits to unverified personal bank accounts or brokers refusing to share a legal entity name.",
              "Always confirm peak-season transport diversions (Ramechhap) and weather-delay hotel liability in writing.",
              "Insurer-first escalation rule: contact your travel-insurance emergency line before boarding non-incapacitated helicopter evacuations.",
              "Confirm porter max load limits (20–25 kg) and guide/porter medical and evacuation insurance.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#0D6E6E] shrink-0 mt-2"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Checklist items are provided for practical pre-deposit preparation and do not constitute
            legal advice.
          </p>
          <Link href="/guides/" className="font-medium text-[#0D6E6E] hover:underline shrink-0">
            Browse vetting guides
          </Link>
        </footer>
      </div>
    </div>
  );
}
