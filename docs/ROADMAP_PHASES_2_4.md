# Trekking Companies Nepal (TCN) — Phase 2–4 Roadmap & Launch Status

Updated: **2026-12-25** (100% Public-Records-Only Publishing Model — Decision #57).

## 1. Completed & Locally Verified

| Layer | Scope Delivered | Status |
| --- | --- | --- |
| **Phase 1 MVP (M1–M4)** | 10-zone homepage, `/companies/` directory, 40 audited operator dossiers, 13 `/best/[segment]/` hubs, Desktop 3-col / Mobile 2-col `/compare/` matrix, `/research/` + 2 flagship studies, `/guides/` + 4 agency-vetting guides, `/verify/how-to-verify/`, `/methodology/`, `/about/`, `/editorial/*`, `POST /api/corrections/` (rate-limited + Turnstile-ready), `trailingSlash: true`, staging `noindex` gate, `npm run qa:ssr`, Playwright CI spec & GitHub Actions workflow. | Complete |
| **Pre-Launch Polish** | Offline SVG favicon (`src/app/icon.svg`), offline `1200×630` PNG OG image (`src/app/opengraph-image.tsx`), OpenGraph/Twitter metadata defaults, branded 404 (`src/app/not-found.tsx`), pure public-records copy across UI & all 40 YAML dossiers (`0` stale local-check mentions). | Complete |
| **Phase 2 Interactive Tools (Wave A)** | Credential Checker (`/verify/`), Trek Cost Calculator & Quote X-Ray (`/tools/cost-calculator/`), Booking Due Diligence Checklist (`/tools/booking-checklist/`), Deterministic Trekking Company Finder (`/tools/company-finder/`). | Complete |
| **Phase 2 Editorial Matchups (Wave B)** | 5 curated alphabetical `a-vs-b` comparisons under `/compare/[matchup]/` with `Article` + `BreadcrumbList` + `FAQPage` JSON-LD, native HTML tables, and CTA links to the 3-way comparator. | Complete |

## 2. Milestone 5 — Go-Live Checklist (Requires User Accounts)

1. Initialize Git repository (`git init`) and push to GitHub to enable `.github/workflows/ci.yml`.
2. Provision **Neon PostgreSQL** (`DATABASE_URL`), run `npm run db:push` and `npm run data:sync` so `/api/corrections/` persists real records (`persisted: true`).
3. Optional: add **Cloudflare Turnstile** keys and render the client widget on `/editorial/corrections/`.
4. Optional: finalize editorial team identity / contact email on `/about/` and decide whether to keep or remove the slim top banner (`PrototypeBanner.tsx`).
5. Deploy preview branch to **Vercel** with `TCN_STAGING=true`, run `QA_BASE_URL=<preview> npm run qa:ssr`, then cut over to production (`TCN_STAGING=false`, custom domain).
6. Submit `sitemap.xml` to **Google Search Console** + **Bing Webmaster Tools**, add **IndexNow** key file, and record Month-0 40-Prompt AI Search Benchmark baseline.

## 3. Future Evidence-Gated Expansion (Post-Launch)

- **Phase 2B — Scale & Registry Spine *(after indexing & GSC baseline)*:**
  - Ingest Tier-1 canonical registry spine (all TAAN / TAAN Gandaki / NMA agencies, kept `noindex` until audited).
  - Expand `tier2_audited` dossiers from `40 → 80–120` operators + add normalized pricing packages for Annapurna Circuit, Manaslu Circuit, and Langtang Valley.
  - Add 5–10 additional high-intent `/compare/[matchup]/` pages driven by real Search Console impressions.
- **Phase 3 — Proprietary Research & `TCEI v1.0` *(after Nepal legal counsel review & ≥70% evidence completeness gate)*:**
  - Calibrate numerical `TCEI v1.0` scoring using 100% public-records-computable pillars (including updated Pillar 5: *Public Booking, Contact & Policy Clarity*, Decision #57).
  - Annual TCN Research Series (Nepal Trekking Company Census, Transparency Report, updated EBC & Annapurna Price Indices).
  - Upgrade major dependency advisories noted by `npm audit` (`next` 16.x, `drizzle-orm` 0.45+, `zod` 4.x) in dedicated migration PRs.
- **Phase 4 — Longitudinal Intelligence & Verified Submissions:**
  - Semi-annual (Jan & Jul) price-index trend dashboards.
  - Booking-proof-verified traveler submissions (strict moderation & legal review).
  - Strictly firewalled, clearly labeled non-editorial commercial options (zero pay-to-rank).
