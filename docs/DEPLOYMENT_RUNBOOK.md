# Trekking Companies Nepal (TCN) — Deployment & Staging Runbook

This runbook covers pushing the platform from the local YAML-backed build to **staging preview** and **production** on **Vercel + Neon PostgreSQL + Cloudflare Turnstile**.

## 1. Environment Variables

Configure these values in Vercel Project Settings (keep secrets out of Git):

| Variable | Staging | Production | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://staging.trekkingcompaniesnepal.com` (or preview URL) | `https://www.trekkingcompaniesnepal.com` | Canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD `@id`s |
| `TCN_STAGING` | `true` | `false` (or unset) | Enforces `X-Robots-Tag: noindex, nofollow` and `robots.txt: Disallow: /` |
| `DATABASE_URL` | Neon staging branch pooled URL | Neon production pooled URL | Persists synced entities and `/api/corrections/` submissions |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional test sitekey | Production sitekey | Cloudflare Turnstile widget on `/editorial/corrections/` |
| `TURNSTILE_SECRET_KEY` | Optional test secret | Production secret | Server-side verification in `src/lib/security/correctionGuard.ts` |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `R2_BUCKET_NAME` | Optional | Optional | Private evidence snapshot archive (Phase 2+) |

> Note: When `DATABASE_URL` is empty, TCN runs read-only from Zod-validated YAML files and logs `/api/corrections/` submissions cleanly as dry-runs. When `TURNSTILE_SECRET_KEY` is empty, Turnstile verification is safely skipped.

## 2. Database Setup (Neon PostgreSQL + Drizzle)

Once `DATABASE_URL` is provisioned in `.env.local` (never committed):

```powershell
# 1. Validate YAML data locally
npm run data:validate

# 2. Push Drizzle schema (10 tables) to Neon PostgreSQL
npm run db:push

# 3. Sync validated YAML records into PostgreSQL
npm run data:sync
```

Verify row counts match `data:validate` (routes, authorities, sources, companies, packages).

## 3. Staging Preview Cutover Gate (Decision #50)

1. Deploy preview branch to Vercel with `TCN_STAGING=true` (Vercel also sets `VERCEL_ENV=preview`, which automatically enables the `noindex` gate).
2. Confirm staging headers return `X-Robots-Tag: noindex, nofollow` and `/robots.txt` outputs `Disallow: /`.
3. Optionally enable Vercel Deployment Protection (password protection) on preview environments.
4. Run the raw-SSR QA suite against the live staging URL:
   ```powershell
   $env:QA_BASE_URL="https://your-staging-preview-url"
   npm run qa:ssr
   ```
5. Click through `/`, `/companies/`, `/compare/`, `/guides/`, `/editorial/corrections/`, and mobile `390x844` layout.

## 4. Production Cutover Checklist

1. Ensure GitHub Actions `TCN CI QA Gates` (`build-and-ssr-qa` + `playwright-e2e`) passes on `main`.
2. Confirm `TCN_STAGING` is `false` (unset) and `VERCEL_ENV=production`.
3. Verify production `/robots.txt` allows `Googlebot`, `bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`, and lists `Sitemap: https://www.trekkingcompaniesnepal.com/sitemap.xml`.
4. Confirm `X-Robots-Tag` is absent on production responses and clean `/companies/` and `/compare/` are indexable while parameterized query URLs emit `noindex, follow`.
5. Confirm `POST /api/corrections/` writes to Neon `correction_requests` table (`persisted: true` in `201` response) and verify Turnstile token enforcement once secret is set.
6. Confirm zero `AggregateRating` or `Review` schema appears in raw HTML.

## 5. Multi-Engine Indexing (Decision #51)

1. **Google Search Console:** Verify domain property via DNS TXT, submit `https://www.trekkingcompaniesnepal.com/sitemap.xml`, inspect `/` and 2–3 key hubs/guides.
2. **Bing Webmaster Tools:** Verify domain (or import from GSC) and submit `https://www.trekkingcompaniesnepal.com/sitemap.xml`.
3. **IndexNow:** Place your IndexNow key file under `public/<key>.txt` and ping updated URLs after each semi-annual (Jan & Jul) cohort/price-index refresh.
