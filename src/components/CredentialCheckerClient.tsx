"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, ExternalLink, Search, ShieldCheck } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import type { EpistemicState } from "@/lib/validation/schemas";

export interface CheckerCredentialItem {
  authorityId: string;
  authorityName: string;
  jurisdiction: string;
  officialUrl: string;
  regNumber: string | null;
  status: EpistemicState;
  statusLabel: string;
  verifiedDateLabel: string;
  sourceTitle?: string;
  notes?: string;
}

export interface CheckerCompanyItem {
  slug: string;
  brandName: string;
  legalName: string | null;
  roleLabel: string;
  hqCity: string;
  countryLabel: string;
  websiteUrl: string;
  lastCheckedLabel: string;
  credentials: CheckerCredentialItem[];
}

type QuickFilter = "all" | "taan_verified" | "intl_bond" | "b_corp" | "pokhara";

function matchesFilter(c: CheckerCompanyItem, filter: QuickFilter): boolean {
  if (filter === "taan_verified") {
    return c.credentials.some(
      (cr) =>
        (cr.authorityId === "taan" || cr.authorityId === "taan-pokhara") &&
        cr.status === "verified"
    );
  }
  if (filter === "intl_bond") {
    return c.credentials.some(
      (cr) =>
        ["uk-atol", "abta", "abtot"].includes(cr.authorityId) &&
        (cr.status === "verified" || cr.status === "company_disclosed")
    );
  }
  if (filter === "b_corp") {
    return c.credentials.some(
      (cr) =>
        cr.authorityId === "b-corp" &&
        (cr.status === "verified" || cr.status === "company_disclosed")
    );
  }
  if (filter === "pokhara") {
    return c.hqCity.toLowerCase() === "pokhara";
  }
  return true;
}

function getStatusPillClass(status: EpistemicState): string {
  switch (status) {
    case "verified":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "company_disclosed":
      return "bg-sky-50 text-sky-900 border-sky-200";
    case "disputed_under_review":
      return "bg-amber-50 text-amber-800 border-amber-200";
    default:
      return "bg-stone-100 text-stone-600 border-stone-200";
  }
}

export function CredentialCheckerClient({
  companies,
}: {
  companies: CheckerCompanyItem[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<QuickFilter>("all");

  const filterOptions = useMemo(
    () => [
      { id: "all" as const, label: "All", count: companies.length },
      {
        id: "taan_verified" as const,
        label: "TAAN verified",
        count: companies.filter((c) => matchesFilter(c, "taan_verified")).length,
      },
      {
        id: "intl_bond" as const,
        label: "ATOL / ABTA / ABTOT",
        count: companies.filter((c) => matchesFilter(c, "intl_bond")).length,
      },
      {
        id: "b_corp" as const,
        label: "B Corp",
        count: companies.filter((c) => matchesFilter(c, "b_corp")).length,
      },
      {
        id: "pokhara" as const,
        label: "Pokhara",
        count: companies.filter((c) => matchesFilter(c, "pokhara")).length,
      },
    ],
    [companies]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((c) => {
      if (!matchesFilter(c, filter)) return false;
      if (!q) return true;
      return (
        c.brandName.toLowerCase().includes(q) ||
        (c.legalName?.toLowerCase().includes(q) ?? false) ||
        c.hqCity.toLowerCase().includes(q) ||
        c.countryLabel.toLowerCase().includes(q) ||
        c.credentials.some(
          (cr) =>
            (cr.regNumber?.toLowerCase().includes(q) ?? false) ||
            cr.authorityName.toLowerCase().includes(q)
        )
      );
    });
  }, [companies, query, filter]);

  return (
    <div className="space-y-5">
      {/* Search + filter pills toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 space-y-4">
        <div className="relative">
          <Search
            className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company name, legal entity, city, or license/ID (e.g. 374, ATOL 2808)..."
            aria-label="Search company credentials"
            className="w-full pl-11 pr-4 py-2.5 bg-[#FAF8F5] border border-stone-200 rounded-full text-sm text-[#0C1E2E] placeholder:text-stone-400 focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                      : "bg-[#FAF8F5] text-stone-700 border-stone-200 hover:border-[#0D6E6E]"
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`tabular-nums ${
                      active ? "text-slate-300" : "text-stone-400"
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-xs font-medium text-stone-500 tabular-nums">
            Showing {filtered.length} of {companies.length} operators
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-8 sm:p-10 space-y-4 text-center max-w-2xl mx-auto">
          <AlertCircle className="w-8 h-8 text-[#0D6E6E] mx-auto" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
              Operator not in our {companies.length}-company database yet?
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              No public record matched{" "}
              <strong className="text-[#0C1E2E]">&ldquo;{query}&rdquo;</strong>. Follow our manual
              registry playbook to check OCR, TAAN, TAAN Gandaki, NMA, and Immigration RAP
              directly.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/verify/how-to-verify/"
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Open registry playbook
            </Link>
            <Link
              href={`/editorial/corrections/?company=${encodeURIComponent(query.trim())}`}
              className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              Request operator review
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((company) => (
            <article
              key={company.slug}
              className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <CompanyLogo slug={company.slug} name={company.brandName} size={40} />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/companies/${company.slug}/`}
                        className="font-heading font-bold text-lg text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline"
                      >
                        {company.brandName}
                      </Link>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FAF8F5] text-stone-700 border border-stone-200">
                        {company.roleLabel}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 leading-relaxed">
                      {company.legalName ? `${company.legalName} · ` : ""}
                      {company.hqCity}, {company.countryLabel} · Last checked{" "}
                      {company.lastCheckedLabel}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/companies/${company.slug}/`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-stone-200 hover:border-[#0D6E6E] text-xs font-semibold text-[#0C1E2E] hover:text-[#0D6E6E] transition-colors"
                  >
                    View profile
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/editorial/corrections/?company=${encodeURIComponent(company.brandName)}`}
                    className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-xs font-medium text-stone-600 transition-colors"
                  >
                    Report update
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-xs sm:text-sm border-collapse min-w-[580px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                      <th scope="col" className="py-2.5 px-4">Authority</th>
                      <th scope="col" className="py-2.5 px-4">Status</th>
                      <th scope="col" className="py-2.5 px-4">Published ID</th>
                      <th scope="col" className="py-2.5 px-4">Checked</th>
                      <th scope="col" className="py-2.5 px-4 text-right">Registry</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {company.credentials.map((cred) => (
                      <tr key={`${company.slug}-${cred.authorityId}`} className="bg-white">
                        <td className="py-3 px-4 align-top">
                          <div className="font-semibold text-[#0C1E2E]">
                            {cred.authorityName}{" "}
                            <span className="font-normal text-xs text-stone-500">
                              ({cred.jurisdiction})
                            </span>
                          </div>
                          {(cred.notes || cred.sourceTitle) && (
                            <p className="text-[11px] text-stone-500 mt-0.5 leading-snug max-w-md">
                              {cred.notes ?? cred.sourceTitle}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusPillClass(cred.status)}`}
                          >
                            {cred.statusLabel}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top text-xs text-stone-700 tabular-nums">
                          {cred.regNumber ?? "Not published"}
                        </td>
                        <td className="py-3 px-4 align-top text-xs text-stone-500 whitespace-nowrap">
                          {cred.verifiedDateLabel}
                        </td>
                        <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                          <a
                            href={cred.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E] hover:underline"
                          >
                            Portal
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
