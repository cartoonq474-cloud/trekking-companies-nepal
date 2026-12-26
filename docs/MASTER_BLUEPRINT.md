# Trekking Companies Nepal (TCN) — Master Platform Blueprint

## 1. Platform Vision & Positioning

- **Flagship Brand:** **Trekking Companies Nepal** (`TCN` / `TCN Research` for citable indexes and reports)
- **Consumer-Facing Category:** *Nepal's Independent Trekking Company Comparison & Verification Platform*
- **Institutional Category:** *Trekking Company Discovery, Comparison & Industry Intelligence Platform*
- **Taglines:** *"Find the Right Trekking Company."* / *"Discover. Research. Compare. Choose."*
- **Core Hybrid Model:** *Clutch + G2 + Wirecutter + Crunchbase* exclusively for Nepal's trekking industry, structured into **three disciplined layers**:
  1. **Layer 1 — Canonical Registry Spine *(Phase 2)*:** Lightweight factual records from TAAN, TAAN Pokhara, NMA, NRB FX, and Immigration RAP (clearly marked un-audited; `noindex` until passing data-richness gate).
  2. **Layer 2 — Audited Operator Dossiers *(Phase 1: ~40; Phase 2: 80–120)*:** Deeply researched entity profiles covering both direct Nepal ground operators and major international resellers/expedition operators, tagged by operational role.
  3. **Layer 3 — Original Research & Diagnostic Tools:** Annual normalized price indices, public-records comparison engine, and Phase 2+ interactive vetting utilities.

## 2. Primary Navigation (5-Bucket Architecture)

`Companies ▾` · `By Trek ▾` · `Compare ▾` · `Research ▾` · `Trust & Verify ▾` | `[Search]` `[Compare (N)]`

## 3. Canonical URL Architecture & Indexation Rules

| Archetype | URL Pattern | Phase | Indexation Policy |
|---|---|---|---|
| Homepage | `/` | P1 | `index, follow` (sole canonical URL for overall rankings) |
| Directory | `/companies/` | P1 | Base = `index`; query filters (`?route=...`) = `noindex, follow` |
| Company Profile | `/companies/[slug]/` | P1 (`tier2`) / P2 (`tier1`) | `tier2_audited` = `index`; sparse `tier1` = `noindex` |
| Recommendation Hubs | `/best/[segment]/` | P1 (13) / P2 (+4) | `index` only with distinct criteria & qualifying set |
| Dynamic Comparator | `/compare/` | P1 | Base = `index`; `?ids=` share URLs = `noindex, follow` |
| Editorial Matchups | `/compare/[a]-vs-[b]/` | P2 | `index` (alphabetical `a < b` slug rule) |
| Research Center | `/research/` & `/research/[slug]/` | P1 (2) / P3 (series) | `index` + `Dataset` JSON-LD + native HTML tables |
| Verification & Tools | `/verify/*`, `/tools/*` | P1 guide / P2–3 tools | Base = `index`; result query states = `noindex` |
| Trust & Guides | `/about/`, `/methodology/`, `/editorial/*`, `/guides/*` | P1 | `index` (strictly agency-selection Source Context) |

## 4. Phase 1 Semantic SEO Network (~64 Indexable Pages)

- **C1 Head Discovery (2):** `/`, `/companies/`
- **C2 Route Hubs (5):** EBC, ABC, Annapurna Circuit, Manaslu Circuit, Langtang Valley
- **C3 Segment Hubs (8):** Local Operators, Budget, Luxury, Beginners, Solo Travelers, Women Travelers, Kathmandu, Pokhara
- **C4 Audited Profiles (~40):** ~24 local (Kathmandu/Pokhara/women-led) + ~9 international resellers/operators + ~7 luxury/niche specialists
- **C5 Comparison (1):** `/compare/`
- **C6 Flagship Research (2):** *TCN EBC True-Cost Price Index*, *Local vs. International Operators Study*
- **C7 Trust & Vetting (~6):** `/verify/how-to-verify/`, `/methodology/`, `/about/`, `/editorial/independence/`, `/editorial/corrections/`, `/editorial/privacy-terms/`, `/guides/how-to-choose-trekking-company/`

## 5. AI Search & Technical Architecture

- **100% SSR/SSG Initial HTML** on all indexable routes (so non-JS crawlers `OAI-SearchBot`, `PerplexityBot`, and `Claude-SearchBot` read full facts, native HTML `<table>` elements, and JSON-LD `@graph`).
- **Linked JSON-LD `@graph`** with persistent `@id` URIs (`Organization`, `ProfilePage`/`TravelAgency`, `ItemList`, `Dataset`, `BreadcrumbList`, `FAQPage`). **Strict prohibition:** Zero fabricated or scraped `AggregateRating` / `Review` schema.
- **Crawler Policy (`robots.txt`):** Allow all Search/Retrieval bots AND allow foundation-model training bots (`GPTBot`, `ClaudeBot`, `Google-Extended`) early.
- **Stack:** Next.js App Router (TypeScript) + Tailwind CSS + 3-Layer CSS Design Tokens (*Alpine Editorial Intelligence*) + Neon PostgreSQL + Drizzle ORM + Zod-validated YAML/MDX data pipeline + Cloudflare R2 private source snapshots.
- **Design System Tokens:** `#0F2942` Slate, `#0D6E6E` Alpine Teal, `#C85A32` Summit Ochre, `#F8F9FA` Canvas; `Plus Jakarta Sans` + `Inter (tabular-nums)` + `JetBrains Mono`.

## 6. Five-Milestone MVP Execution Plan

1. **M1 (Current):** Master docs + Next.js/Tailwind/Token scaffold + 10-table Drizzle schema + Zod validators + Price Normalization Engine + JSON-LD builder + **Live Coded Prototype (6 fictional seed operators)** + concurrent 10-company real pilot audit.
2. **M2:** Complete remaining ~30 real company audits + sync all ~40 verified YAML records to Neon Postgres.
3. **M3:** Public online registry cross-checks + finalize 13 `/best/` hubs, 2 flagship studies, and 3 remaining agency-vetting guides (passive `/editorial/corrections/` right-of-reply, zero outbound emails).
4. **M4 (Stage 18):** Automated CI QA gates + 7 release gates on password-protected `noindex` staging preview.
5. **M5 (Launch):** Production cutover, GSC + Bing + IndexNow submission, Month-0 40-Prompt AI Benchmark baseline.

## 7. Evidence-Gated Growth Phases

- **Phase 2:** Automated Tier-1 Registry Spine + `/verify/` Credential Checker + Trek Cost/Quote X-Ray + Due Diligence Checklist + Editorial `/compare/a-vs-b/` + 80–120 public-records audited dossiers.
- **Phase 3:** Calibrated numerical `TCEI v1.0` (after Nepal legal counsel review, ≥70% evidence gate) + Deterministic Company Finder + Annual TCN Research Series.
- **Phase 4:** Longitudinal pricing dashboards + booking-proof-verified traveler submissions + strictly non-conflicted B2B datasets.

## 8. Operating Cadence (Nepal Small Team)

- **Weekly (~2–3 hrs):** Corrections/right-of-reply queue (5–7 business day SLA), crawl health, regulatory change monitoring.
- **Monthly (~2–3 hrs):** 40-Prompt Empirical AI Benchmark Audit, compare/directory funnel telemetry, AI bot crawl logs.
- **Semi-Annual Sprints (Jan & Jul, ~25–35 hrs each):** Refresh package pricing, flight/permit rules, registry checks, and Price Indices ahead of Spring (Mar–May) & Autumn (Sep–Nov) peaks.
