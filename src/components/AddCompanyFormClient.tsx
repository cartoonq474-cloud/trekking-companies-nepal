"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export interface AddCompanyRouteOption {
  slug: string;
  name: string;
}

const REG_OPTIONS = [
  { id: "taan", label: "TAAN Membership (Kathmandu)", placeholder: "e.g., 1234" },
  { id: "taan-pokhara", label: "TAAN Gandaki (Pokhara)", placeholder: "e.g., 456" },
  { id: "ocr", label: "OCR Company Registration (Nepal)", placeholder: "e.g., 98765/074/075" },
  { id: "dot", label: "Department of Tourism Licence", placeholder: "e.g., 2105" },
  { id: "nma", label: "NMA Membership", placeholder: "e.g., 789" },
  { id: "uk-atol", label: "UK CAA ATOL / ABTA (International)", placeholder: "e.g., ATOL 12345" },
];

export function AddCompanyFormClient({ routes }: { routes: AddCompanyRouteOption[] }) {
  const [brandName, setBrandName] = useState("");
  const [legalName, setLegalName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [foundedYear, setFoundedYear] = useState("");
  const [hqCity, setHqCity] = useState("Kathmandu");
  const [hqCountry, setHqCountry] = useState("Nepal");
  const [officeAddress, setOfficeAddress] = useState("");
  const [operatorRole, setOperatorRole] = useState<
    "direct_nepal_operator" | "intl_own_nepal_ops" | "intl_reseller_dmc"
  >("direct_nepal_operator");

  const [regValues, setRegValues] = useState<Record<string, string>>({});
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>(["everest-base-camp"]);
  const [pricingUrl, setPricingUrl] = useState("");
  const [womenLed, setWomenLed] = useState(false);
  const [privateAvailable, setPrivateAvailable] = useState(true);
  const [smallGroupAvailable, setSmallGroupAvailable] = useState(true);
  const [editorialSummary, setEditorialSummary] = useState("");

  const [submitterName, setSubmitterName] = useState("");
  const [submitterRole, setSubmitterRole] = useState<
    "owner_director" | "staff_representative" | "traveler_suggestion" | "other"
  >("owner_director");
  const [submitterEmail, setSubmitterEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  function toggleRoute(slug: string) {
    setSelectedRoutes((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedRoutes.length === 0) {
      setErrorMsg("Please select at least one trekking route.");
      return;
    }

    const registrations = Object.entries(regValues)
      .filter(([, val]) => val.trim().length > 0)
      .map(([authorityId, regNumber]) => ({
        authorityId,
        regNumber: regNumber.trim(),
      }));

    const parsedYear = foundedYear.trim() ? Number(foundedYear.trim()) : null;

    setSubmitting(true);
    try {
      const res = await fetch("/api/company-submissions/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: brandName.trim(),
          legalName: legalName.trim() || undefined,
          websiteUrl: websiteUrl.trim(),
          foundedYear:
            parsedYear !== null && Number.isInteger(parsedYear) ? parsedYear : null,
          hqCity: hqCity.trim(),
          hqCountry: hqCountry.trim(),
          officeAddress: officeAddress.trim() || undefined,
          operatorRole,
          registrations,
          routeSlugs: selectedRoutes,
          pricingUrl: pricingUrl.trim() || undefined,
          womenLed,
          privateAvailable,
          smallGroupAvailable,
          editorialSummary: editorialSummary.trim() || undefined,
          submitterName: submitterName.trim(),
          submitterRole,
          submitterEmail: submitterEmail.trim(),
          notes: notes.trim() || undefined,
          websiteHoneypot: honeypot,
        }),
      });

      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit company right now.");
        return;
      }

      setSubmittedId(data.id ?? "TCN-ADD-PENDING");
    } catch {
      setErrorMsg("Network error while submitting listing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-10 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          Queued for quality-rater approval
        </div>
        <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E]">
          Company listing received
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Reference ID:{" "}
          <strong className="font-mono text-[#0C1E2E] bg-stone-100 px-2 py-0.5 rounded">
            {submittedId}
          </strong>
        </p>
        <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
          A Trekking Companies Nepal quality rater will review your details and check public
          registrations. Once approved, the profile publishes automatically into our directory,
          credential checker, and review selector — completely free of charge.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/companies/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold min-h-[44px]"
          >
            Browse company directory
          </Link>
          <Link
            href="/verify/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-stone-300 text-[#0C1E2E] hover:bg-stone-50 text-sm font-semibold min-h-[44px]"
          >
            Open credential checker
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="add-company-hp">Leave blank</label>
        <input
          id="add-company-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Section 1: Company Identity */}
      <fieldset className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4">
        <legend className="font-heading font-bold text-lg text-[#0C1E2E] px-1">
          1. Company identity
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ac-brand" className="block text-sm font-semibold text-[#0C1E2E]">
              Brand / trading name <span className="text-[#C85A32]">*</span>
            </label>
            <input
              id="ac-brand"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g., Sherpa Trail Expeditions"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-legal" className="block text-sm font-semibold text-[#0C1E2E]">
              Registered legal name <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="ac-legal"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              placeholder="e.g., Sherpa Trail Expeditions Pvt. Ltd."
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-web" className="block text-sm font-semibold text-[#0C1E2E]">
              Official website <span className="text-[#C85A32]">*</span>
            </label>
            <input
              id="ac-web"
              type="url"
              required
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-year" className="block text-sm font-semibold text-[#0C1E2E]">
              Year founded <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="ac-year"
              type="number"
              min={1950}
              max={2027}
              inputMode="numeric"
              value={foundedYear}
              onChange={(e) => setFoundedYear(e.target.value)}
              placeholder="e.g., 2016"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-city" className="block text-sm font-semibold text-[#0C1E2E]">
              HQ city <span className="text-[#C85A32]">*</span>
            </label>
            <input
              id="ac-city"
              required
              value={hqCity}
              onChange={(e) => setHqCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-country" className="block text-sm font-semibold text-[#0C1E2E]">
              HQ country <span className="text-[#C85A32]">*</span>
            </label>
            <input
              id="ac-country"
              required
              value={hqCountry}
              onChange={(e) => setHqCountry(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ac-role" className="block text-sm font-semibold text-[#0C1E2E]">
              Operator type <span className="text-[#C85A32]">*</span>
            </label>
            <select
              id="ac-role"
              value={operatorRole}
              onChange={(e) =>
                setOperatorRole(
                  e.target.value as
                    | "direct_nepal_operator"
                    | "intl_own_nepal_ops"
                    | "intl_reseller_dmc"
                )
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            >
              <option value="direct_nepal_operator">Direct Nepal-based operator</option>
              <option value="intl_own_nepal_ops">International brand with own Nepal office</option>
              <option value="intl_reseller_dmc">International reseller using local Nepal DMC</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-addr" className="block text-sm font-semibold text-[#0C1E2E]">
              Office address <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="ac-addr"
              value={officeAddress}
              onChange={(e) => setOfficeAddress(e.target.value)}
              placeholder="e.g., Thamel Marg, Kathmandu"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>
        </div>
      </fieldset>

      {/* Section 2: Public Registrations */}
      <fieldset className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4">
        <legend className="font-heading font-bold text-lg text-[#0C1E2E] px-1">
          2. Public registrations (optional)
        </legend>
        <p className="text-xs sm:text-sm text-slate-600">
          Add any registration numbers we can cross-check against official directories. Missing
          numbers are shown as &ldquo;Not published&rdquo; rather than penalized.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {REG_OPTIONS.map((reg) => (
            <div key={reg.id} className="space-y-1.5">
              <label
                htmlFor={`reg-${reg.id}`}
                className="block text-xs font-semibold text-[#0C1E2E]"
              >
                {reg.label}
              </label>
              <input
                id={`reg-${reg.id}`}
                value={regValues[reg.id] ?? ""}
                onChange={(e) =>
                  setRegValues((prev) => ({ ...prev, [reg.id]: e.target.value }))
                }
                placeholder={reg.placeholder}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
              />
            </div>
          ))}
        </div>
      </fieldset>

      {/* Section 3: Routes & Operations */}
      <fieldset className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4">
        <legend className="font-heading font-bold text-lg text-[#0C1E2E] px-1">
          3. Routes &amp; operations
        </legend>

        <div className="space-y-2">
          <div className="text-sm font-semibold text-[#0C1E2E]">
            Core routes operated <span className="text-[#C85A32]">*</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {routes.map((r) => {
              const checked = selectedRoutes.includes(r.slug);
              return (
                <label
                  key={r.slug}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                    checked
                      ? "border-[#0D6E6E] bg-teal-50 text-[#0C1E2E]"
                      : "border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F5]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRoute(r.slug)}
                    className="rounded border-stone-300 text-[#0D6E6E] focus:ring-[#0D6E6E]"
                  />
                  <span>{r.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ac-pricing" className="block text-sm font-semibold text-[#0C1E2E]">
            Published pricing URL <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="ac-pricing"
            type="url"
            value={pricingUrl}
            onChange={(e) => setPricingUrl(e.target.value)}
            placeholder="https://example.com/everest-base-camp-trek/"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
          />
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-sm text-slate-700">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={privateAvailable}
              onChange={(e) => setPrivateAvailable(e.target.checked)}
              className="rounded border-stone-300 text-[#0D6E6E]"
            />
            Private trips
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={smallGroupAvailable}
              onChange={(e) => setSmallGroupAvailable(e.target.checked)}
              className="rounded border-stone-300 text-[#0D6E6E]"
            />
            Small-group departures
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={womenLed}
              onChange={(e) => setWomenLed(e.target.checked)}
              className="rounded border-stone-300 text-[#0D6E6E]"
            />
            Women-led operator
          </label>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ac-summary" className="block text-sm font-semibold text-[#0C1E2E]">
            Short factual description <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="ac-summary"
            rows={3}
            maxLength={600}
            value={editorialSummary}
            onChange={(e) => setEditorialSummary(e.target.value)}
            placeholder="Factual overview of routes, trip style, and operations (no promotional superlatives)."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
          />
        </div>
      </fieldset>

      {/* Section 4: Submitter Contact */}
      <fieldset className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-4">
        <legend className="font-heading font-bold text-lg text-[#0C1E2E] px-1">
          4. Your contact details (kept private)
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ac-sub-name" className="block text-sm font-semibold text-[#0C1E2E]">
              Your name <span className="text-[#C85A32]">*</span>
            </label>
            <input
              id="ac-sub-name"
              required
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ac-sub-role" className="block text-sm font-semibold text-[#0C1E2E]">
              Relationship to company <span className="text-[#C85A32]">*</span>
            </label>
            <select
              id="ac-sub-role"
              value={submitterRole}
              onChange={(e) =>
                setSubmitterRole(
                  e.target.value as
                    | "owner_director"
                    | "staff_representative"
                    | "traveler_suggestion"
                    | "other"
                )
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
            >
              <option value="owner_director">Owner / Managing Director</option>
              <option value="staff_representative">Authorized Staff Member</option>
              <option value="traveler_suggestion">Past Traveler Suggesting an Operator</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ac-sub-email" className="block text-sm font-semibold text-[#0C1E2E]">
            Email address <span className="text-[#C85A32]">*</span>
          </label>
          <input
            id="ac-sub-email"
            type="email"
            required
            value={submitterEmail}
            onChange={(e) => setSubmitterEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ac-notes" className="block text-sm font-semibold text-[#0C1E2E]">
            Notes or source links for reviewers{" "}
            <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="ac-notes"
            rows={2}
            maxLength={1500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-[#0C1E2E] focus:outline-none focus:ring-2 focus:ring-[#0D6E6E]"
          />
        </div>
      </fieldset>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
        >
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-600 max-w-md">
          <ShieldCheck className="w-4 h-4 text-[#0D6E6E] shrink-0 mt-0.5" />
          <span>
            Free forever. Submissions remain pending until approved by a quality rater, then
            publish automatically to our directory.
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] disabled:bg-stone-300 text-white text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
        >
          {submitting ? "Submitting..." : "Submit company listing"}
        </button>
      </div>
    </form>
  );
}
