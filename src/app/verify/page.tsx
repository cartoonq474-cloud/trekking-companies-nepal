import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, ShieldCheck } from "lucide-react";
import {
  CredentialCheckerClient,
  type CheckerCompanyItem,
} from "@/components/CredentialCheckerClient";
import {
  formatAuditDate,
  formatCountryName,
  formatOperatorRole,
} from "@/lib/data/companyProfile";
import { loadDatasetWithApprovedCompanies } from "@/lib/data/liveData";

export const dynamic = "force-dynamic";
import { buildBreadcrumbNode } from "@/lib/schema/jsonLd";
import { getSiteUrl } from "@/lib/utils";

const STATUS_PLAIN: Record<string, string> = {
  verified: "Verified",
  company_disclosed: "Company-reported",
  not_publicly_documented: "Not published",
  not_applicable: "Not applicable",
  disputed_under_review: "Under review",
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasParams = Object.keys(params).length > 0;
  return {
    title: "Nepal Trekking Company Credential Checker",
    description:
      "Search Nepal and international trekking operators to inspect TAAN, TAAN Gandaki, NMA, OCR, NRB FX, UK CAA ATOL, ABTA, ABTOT, and B-Corp statuses with primary registry links.",
    alternates: { canonical: "/verify/" },
    robots: hasParams ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function CredentialCheckerPage() {
  const dataset = await loadDatasetWithApprovedCompanies();
  const authorityById = new Map(dataset.authorities.map((a) => [a.id, a]));
  const sourceById = new Map(dataset.sources.map((s) => [s.id, s]));

  const companies: CheckerCompanyItem[] = dataset.companies.map((c) => ({
    slug: c.slug,
    brandName: c.brandName,
    legalName: c.legalName,
    roleLabel: formatOperatorRole(c.operatorRole),
    hqCity: c.hqCity,
    countryLabel: formatCountryName(c.hqCountry),
    websiteUrl: c.websiteUrl,
    lastCheckedLabel: formatAuditDate(c.lastFullAuditAt),
    credentials: c.credentials.map((cr) => {
      const auth = authorityById.get(cr.authorityId);
      const src = sourceById.get(cr.sourceId);
      return {
        authorityId: cr.authorityId,
        authorityName: auth?.name ?? cr.authorityId.toUpperCase(),
        jurisdiction: auth?.jurisdiction ?? "—",
        officialUrl: auth?.officialUrl ?? c.websiteUrl,
        regNumber: cr.regNumber,
        status: cr.epistemicState,
        statusLabel: STATUS_PLAIN[cr.epistemicState] ?? "Not published",
        verifiedDateLabel: formatAuditDate(cr.verifiedAt),
        sourceTitle: src?.title,
        notes: cr.notes,
      };
    }),
  }));

  const taanVerifiedCount = companies.filter((c) =>
    c.credentials.some(
      (cr) =>
        (cr.authorityId === "taan" || cr.authorityId === "taan-pokhara") &&
        cr.status === "verified"
    )
  ).length;

  const intlBondedCount = companies.filter((c) =>
    c.credentials.some(
      (cr) =>
        ["uk-atol", "abta", "abtot"].includes(cr.authorityId) &&
        (cr.status === "verified" || cr.status === "company_disclosed")
    )
  ).length;

  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/verify/#webpage`,
        url: `${siteUrl}/verify/`,
        name: "Nepal Trekking Company Credential Checker",
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Credential Checker", url: "/verify/" },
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
        <div className="tcn-container max-w-5xl pt-8 pb-20 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Credential Checker</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Nepal Trekking Company Credential Checker
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Inspect public registration claims, TAAN, TAAN Gandaki, and NMA listings, and overseas
              financial protection (UK CAA ATOL, ABTA, ABTOT, B Corp) across all {companies.length}{" "}
              reviewed operators — clearly separating <em>Verified</em> records from{" "}
              <em>Company-reported</em> statements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-semibold">
            <Link
              href="/verify/how-to-verify/"
              className="inline-flex items-center gap-1.5 text-teal-200 hover:text-white hover:underline"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Manual registry playbook
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/editorial/corrections/"
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white hover:underline"
            >
              Submit an official registry update →
            </Link>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* Overlapping 4-column KPI ribbon */}
        <section
          aria-label="Registry database summary"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Operators indexed</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {companies.length}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">TAAN verified</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-emerald-700 tabular-nums">
              {taanVerifiedCount}
            </div>
          </div>
          <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
            <div className="text-xs font-medium text-stone-500">ATOL / ABTA / ABTOT</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
              {intlBondedCount}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Official registries linked</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {dataset.authorities.length}
            </div>
          </div>
        </section>

        <CredentialCheckerClient companies={companies} />

        {/* Official Reference Registries */}
        <section className="space-y-4 pt-2">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Official reference registries ({dataset.authorities.length})
            </h2>
            <p className="text-sm text-stone-600">
              Direct links to every institutional registry we reference when checking public status.
            </p>
          </div>
          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                  <th scope="col" className="py-3.5 px-4">Authority</th>
                  <th scope="col" className="py-3.5 px-4">Jurisdiction</th>
                  <th scope="col" className="py-3.5 px-4">Lookup purpose</th>
                  <th scope="col" className="py-3.5 px-4 text-right">Official link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {dataset.authorities.map((auth) => (
                  <tr key={auth.id} className="bg-white">
                    <td className="py-3 px-4 font-semibold text-[#0C1E2E] align-top">
                      {auth.name}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-500 align-top whitespace-nowrap">
                      {auth.jurisdiction}
                    </td>
                    <td className="py-3 px-4 text-stone-600 leading-relaxed align-top">
                      {auth.lookupNotes}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap align-top">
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

        {/* Bottom notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            A missing TAAN listing does not automatically mean an operator is unlicensed — verify
            directly with Nepal&rsquo;s OCR and Department of Tourism registries. Company logos remain
            trademarks of their owners and appear for identification only.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/verify/how-to-verify/" className="font-medium text-[#0D6E6E] hover:underline">
              How to verify
            </Link>
            <Link
              href="/editorial/privacy-terms/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Terms &amp; logo notice
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
