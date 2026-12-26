# TCN Editorial Independence, Epistemic & Legal Charter

## 1. Non-Negotiable Editorial Independence Firewall

1. **Zero Pay-to-Rank:** No trekking operator can pay to enter recommendations, raise evaluations, suppress verified disclosures, or hide limitations.
2. **Strict Separation of Entity Tiers:** Every profile clearly distinguishes **`Tier 1: Registry Record`** (automated factual public data only; un-audited) from **`Tier 2: TCN Audited Dossier`** (independently checked & normalized).
3. **Mandatory Provenance & Right-of-Reply:** Every auditable factual attribute carries a `source_type`, `source_reference`, and `last_verified_at` timestamp, backed by a public factual correction mechanism (`/editorial/corrections/`).
4. **Conflict-of-Interest Disclosure:** Founders and editorial contributors disclose any ownership, employment, or commercial relationship with profiled trekking operators (default baseline: zero ownership stake).

## 2. Five-State Epistemic Taxonomy

| State | Meaning | UI Display | Legal Purpose |
|---|---|---|---|
| `verified` | Corroborated via official registry, license scan, local check, or direct audit | Green check-circle (`Verified`) | Strongest evidentiary tier |
| `company_disclosed` | Published on official company site or written reply (not independently corroborated) | Blue file-text (`Company-Reported`) | Separates self-claims from audits |
| `not_publicly_documented` | Checked public channels; policy/fact not published | **Neutral gray** minus-circle (`Not Documented`) | **Never** equates missing info with "unsafe" or "bad" |
| `not_applicable` | Outside legal jurisdiction (e.g., TAAN on a UK reseller) | Light gray slash (`N/A`) | Prevents apples-to-oranges penalties |
| `disputed_under_review` | Formal right-of-reply inquiry currently being verified | Amber clock (`Under Review`) | Ensures good-faith fairness |

## 3. Nepal Legal & Privacy Safeguards

- **Privacy Act, 2075 (2018) — Section 12:** Publish **organization-level public business data only** (registered name, public commercial office address, registration numbers, official company site, published policies). Do **not** publish private phone numbers, personal emails, residential addresses, or non-consensual personal staff/guide bios.
- **Electronic Transactions Act, 2063 (Section 47) & Muluki Criminal Code, 2074 (Sections 305–308):** Archive timestamped primary source snapshots privately in Cloudflare R2 for every claim. Use strictly factual, neutral, non-accusatory phrasing (never *"scam"*, *"fake"*, *"unsafe"*). Rely strictly on verifiable truth in the public interest and fair comment in good faith.
- **Third-Party Review Terms:** **Zero scraping or republishing** of Tripadvisor, Google, TourRadar, or ExpedReview review texts or proprietary star averages. Provide neutral outbound profile links only.

## 4. Public-Records-Only Sourcing & Passive Right-of-Reply Protocol

TCN compiles operator dossiers **strictly from publicly accessible internet records** — without sending outbound pre-publication solicitation emails or conducting mystery-shopping outreach:

- **Permitted Primary Sources:** Official operator websites and public institutional online registries (OCR CAMIS, TAAN, TAAN Pokhara, NMA, NRB FX, Department of Immigration RAP, UK CAA ATOL, ABTA, ABTOT, Certified B-Corp).
- **Evidence Archiving:** Record exact source URLs and retrieval dates for every claim (archive timestamped snapshots privately in Cloudflare R2 prior to production scale).
- **Neutral Missing-Data Rule:** Unpublished details remain neutrally labeled **`Not Publicly Documented`** — never inferred as negative, unsafe, or non-compliant.
- **Passive Post-Publication Right-of-Reply:** No outreach is required prior to publishing public records. Any operator wishing to update an outdated fact or submit verifiable primary documentation can use `/editorial/corrections/` anytime.

## 5. Right-of-Reply & Corrections SLA

- **Submission URL:** `/editorial/corrections/`
- **Required Fields:** Entity name, affected field, submitted correction, verifiable source URL or official document reference, submitter role/contact.
- **Review SLA:** **5–7 business days.** Corroborated updates are logged with timestamp in the entity's public changelog.

## 6. Revised 7-Pillar `TCEI v1.0` Specification *(Phase 3 Rollout)*

Numerical `TCEI v1.0` scores launch **only in Phase 3** after ≥1 full seasonal refresh of public records and Nepal legal counsel sign-off:

| # | Pillar | Weight | Primary Evidence |
|---|---|---:|---|
| 1 | Pricing & Commercial Transparency | 20% | `BenchmarkPackage` 14-item matrix & delay/refund disclosures |
| 2 | Safety Protocol & Acclimatization Design | 20% | WMS/HRA ascent audit + oximeter/oxygen/rescue policy disclosures |
| 3 | Legal Credentials & Institutional Verification | 15% | S1 public online registries & published HQ (or intl bonding) |
| 4 | Guide Standards & Operational Depth | 15% | Licensing policy, WFA training, ratios, founding continuity |
| 5 | Public Booking, Contact & Policy Clarity | 10% | Deposit, refund, cancellation, delay & published contact clarity |
| 6 | Responsible Tourism & Staff Welfare Transparency | 10% | Porter weight limit, staff insurance, wage/env disclosures |
| 7 | Traveler-Fit Flexibility & Honesty | 10% | Honest lodge tiering, deposit terms, solo/female/private clarity |

- **Eligibility Gate:** **≥70%** documented core evidence required. Operators below 70% display neutrally as **`Insufficient Public Data — Not Numerically Scored`**.
- **Missing-Data Formula:** Undocumented sub-criteria on eligible operators are excluded proportionally from the denominator and lower the visible **Data Confidence Band** (*High ≥85%* / *Medium 70–84%*).
