"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function CorrectionFormClient({ initialCompany = "" }: { initialCompany?: string }) {
  const [companyName, setCompanyName] = useState(initialCompany);
  const [affectedField, setAffectedField] = useState("");
  const [proposedCorrection, setProposedCorrection] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [submitterRole, setSubmitterRole] = useState("company_representative");
  const [contactEmail, setContactEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/corrections/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          affectedField,
          proposedCorrection,
          evidenceUrl,
          submitterRole,
          contactEmail,
          websiteHoneypot: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not submit correction request. Please verify all fields.");
      } else {
        setSuccessId(data.id);
      }
    } catch {
      setError("Network error while submitting request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 sm:p-7 space-y-2 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
        <div className="flex items-center gap-2 font-heading font-bold text-lg text-emerald-800">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          Correction request logged ({successId})
        </div>
        <p className="text-sm text-emerald-900 leading-relaxed">
          Thank you. Our editorial team reviews primary-sourced corrections and right-of-reply
          disclosures within <strong>5–7 business days</strong>.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-5"
    >
      {error && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 text-rose-800 text-sm p-3.5 rounded-xl"
        >
          {error}
        </div>
      )}

      {/* Honeypot field for bot filtering */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="cor-honeypot">
          Website
          <input
            id="cor-honeypot"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="cor-company"
            className="block text-xs font-semibold text-stone-700 mb-1.5"
          >
            Company name *
          </label>
          <input
            id="cor-company"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
          />
        </div>
        <div>
          <label
            htmlFor="cor-field"
            className="block text-xs font-semibold text-stone-700 mb-1.5"
          >
            Affected field *
          </label>
          <input
            id="cor-field"
            required
            placeholder="e.g. TAAN ID, Ramechhap transfer, porter policy"
            value={affectedField}
            onChange={(e) => setAffectedField(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] placeholder:text-stone-400 focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="cor-details"
          className="block text-xs font-semibold text-stone-700 mb-1.5"
        >
          Proposed factual correction / update *
        </label>
        <textarea
          id="cor-details"
          required
          rows={4}
          value={proposedCorrection}
          onChange={(e) => setProposedCorrection(e.target.value)}
          className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] focus:outline-none focus:border-[#0D6E6E] focus:bg-white transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor="cor-evidence"
          className="block text-xs font-semibold text-stone-700 mb-1.5"
        >
          Primary source evidence URL *
        </label>
        <input
          id="cor-evidence"
          required
          type="url"
          placeholder="https://..."
          value={evidenceUrl}
          onChange={(e) => setEvidenceUrl(e.target.value)}
          className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] placeholder:text-stone-400 focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="cor-role"
            className="block text-xs font-semibold text-stone-700 mb-1.5"
          >
            Your role *
          </label>
          <select
            id="cor-role"
            value={submitterRole}
            onChange={(e) => setSubmitterRole(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
          >
            <option value="company_representative">Company representative</option>
            <option value="traveler_with_evidence">Traveler with primary evidence</option>
            <option value="industry_association">Industry association / official body</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="cor-email"
            className="block text-xs font-semibold text-stone-700 mb-1.5"
          >
            Contact email *
          </label>
          <input
            id="cor-email"
            required
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm text-[#0C1E2E] focus:outline-none focus:border-[#0D6E6E] focus:bg-white min-h-[44px] transition-colors"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-[#0D6E6E] hover:bg-[#0a5a5a] disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 rounded-full transition-colors min-h-[44px]"
      >
        {submitting ? "Submitting..." : "Submit factual correction"}
      </button>
    </form>
  );
}
