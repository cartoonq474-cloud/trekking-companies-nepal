import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import path from "node:path";

const PORT = 3100;
const EXTERNAL_BASE_URL = process.env.QA_BASE_URL?.replace(/\/$/, "");
const BASE_URL = EXTERNAL_BASE_URL ?? `http://127.0.0.1:${PORT}`;

const INDEXABLE_ROUTES = [
  "/",
  "/companies/",
  "/companies/nepal-hiking-team/",
  "/companies/3-sisters-adventure-trekking/",
  "/best/everest-base-camp/",
  "/best/manaslu-circuit/",
  "/best/upper-mustang/",
  "/best/kanchenjunga/",
  "/best/women-travelers/",
  "/compare/",
  "/compare/g-adventures-vs-nepal-hiking-team/",
  "/compare/3-sisters-adventure-trekking-vs-malla-sisters/",
  "/research/",
  "/research/everest-base-camp-price-index/",
  "/research/annapurna-manaslu-langtang-price-index/",
  "/research/nepal-trekking-transparency-report/",
  "/research/local-vs-international-operators/",
  "/research/nepal-trekking-operator-census/",
  "/guides/",
  "/guides/lukla-flight-delay-ramechhap-policy/",
  "/guides/helicopter-rescue-scam-protection/",
  "/guides/mandatory-guide-solo-manaslu-rules/",
  "/guides/how-to-choose-trekking-company/",
  "/verify/",
  "/verify/how-to-verify/",
  "/tools/cost-calculator/",
  "/tools/booking-checklist/",
  "/tools/company-finder/",
  "/methodology/",
  "/about/",
  "/editorial/independence/",
  "/editorial/corrections/",
  "/editorial/privacy-terms/",
  "/reviews/",
  "/write-review/",
  "/add-company/",
  "/blog/",
  "/blog/why-nepal-trek-quotes-cost-more-than-advertised/",
];

const TABULAR_ROUTES = new Set([
  "/",
  "/companies/nepal-hiking-team/",
  "/best/everest-base-camp/",
  "/best/upper-mustang/",
  "/best/kanchenjunga/",
  "/guides/lukla-flight-delay-ramechhap-policy/",
  "/guides/helicopter-rescue-scam-protection/",
  "/guides/mandatory-guide-solo-manaslu-rules/",
  "/compare/g-adventures-vs-nepal-hiking-team/",
  "/compare/3-sisters-adventure-trekking-vs-malla-sisters/",
  "/verify/",
  "/verify/how-to-verify/",
  "/tools/cost-calculator/",
  "/research/everest-base-camp-price-index/",
  "/research/annapurna-manaslu-langtang-price-index/",
  "/research/nepal-trekking-transparency-report/",
  "/research/local-vs-international-operators/",
  "/research/nepal-trekking-operator-census/",
]);

const JSON_LD_ROUTES = new Set([
  "/",
  "/companies/nepal-hiking-team/",
  "/best/everest-base-camp/",
  "/best/upper-mustang/",
  "/best/kanchenjunga/",
  "/research/everest-base-camp-price-index/",
  "/research/annapurna-manaslu-langtang-price-index/",
  "/research/nepal-trekking-transparency-report/",
  "/research/local-vs-international-operators/",
  "/research/nepal-trekking-operator-census/",
  "/guides/",
  "/guides/lukla-flight-delay-ramechhap-policy/",
  "/compare/g-adventures-vs-nepal-hiking-team/",
  "/compare/3-sisters-adventure-trekking-vs-malla-sisters/",
  "/blog/",
  "/blog/why-nepal-trek-quotes-cost-more-than-advertised/",
]);

const NOINDEX_PARAM_ROUTES = [
  "/companies/?q=Everest",
  "/companies/?route=everest-base-camp",
  "/compare/?ids=nepal-hiking-team,g-adventures",
  "/blog/?category=Pricing%20%26%20Costs",
];

interface CheckResult {
  area: string;
  target: string;
  passed: boolean;
  detail: string;
}

const results: CheckResult[] = [];

function record(area: string, target: string, passed: boolean, detail: string) {
  results.push({ area, target, passed, detail });
  if (!passed) {
    console.error(`[FAIL] ${area} ${target}: ${detail}`);
  }
}

async function waitForServer(url: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status >= 200 && res.status < 500) return;
    } catch {
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for server at ${url}`);
}

function stopChild(child: ChildProcess | null) {
  if (!child || child.exitCode !== null || child.killed) return;
  if (process.platform === "win32" && child.pid) {
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

function hasRobotsNoindex(html: string): boolean {
  const match = html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)
    ?? html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']robots["']/i);
  return Boolean(match && /noindex/i.test(match[1]));
}

function extractJsonLdBlocks(html: string): string[] {
  const blocks: string[] = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    blocks.push(match[1].trim());
  }
  return blocks;
}

async function runChecks() {
  for (const route of INDEXABLE_ROUTES) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    const html = await res.text();
    const okStatus = res.status === 200;
    record("SSR 200", route, okStatus, okStatus ? "HTTP 200 (no redirect)" : `HTTP ${res.status}`);
    if (!okStatus) continue;

    record("H1", route, /<h1[\s>]/i.test(html), /<h1[\s>]/i.test(html) ? "present" : "missing <h1>");

    const noBadSchema =
      !html.includes("AggregateRating") && !html.includes('"@type":"Review"');
    record(
      "Schema Guard",
      route,
      noBadSchema,
      noBadSchema ? "zero AggregateRating/Review" : "forbidden schema detected"
    );

    if (TABULAR_ROUTES.has(route)) {
      const hasTable = /<table[\s>]/i.test(html);
      record("Native Table", route, hasTable, hasTable ? "present" : "missing <table>");
    }

    if (JSON_LD_ROUTES.has(route)) {
      const blocks = extractJsonLdBlocks(html);
      let valid = blocks.length > 0;
      let detail = `${blocks.length} valid JSON-LD block(s)`;
      for (const block of blocks) {
        try {
          JSON.parse(block);
        } catch (err) {
          valid = false;
          detail = `JSON parse error: ${String(err)}`;
          break;
        }
      }
      if (blocks.length === 0) detail = "zero application/ld+json blocks";
      record("JSON-LD", route, valid, detail);
    }

    if (route === "/companies/" || route === "/compare/") {
      const cleanIndex = !hasRobotsNoindex(html);
      record("Clean Index", route, cleanIndex, cleanIndex ? "indexable" : "unexpected noindex");
    }
  }

  for (const route of NOINDEX_PARAM_ROUTES) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
    const html = await res.text();
    const ok = res.status === 200 && hasRobotsNoindex(html);
    record(
      "Param Noindex",
      route,
      ok,
      `HTTP ${res.status}, noindex=${hasRobotsNoindex(html)}`
    );
  }

  // Discovery assets
  const robotsRes = await fetch(`${BASE_URL}/robots.txt`, { redirect: "manual" });
  const robotsTxt = await robotsRes.text();
  const robotsOk =
    robotsRes.status === 200 &&
    robotsTxt.includes("OAI-SearchBot") &&
    robotsTxt.includes("PerplexityBot") &&
    robotsTxt.includes("Googlebot") &&
    /Sitemap:/i.test(robotsTxt);
  record("Discovery", "/robots.txt", robotsOk, `HTTP ${robotsRes.status}`);

  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`, { redirect: "manual" });
  const sitemapXml = await sitemapRes.text();
  const sitemapOk =
    sitemapRes.status === 200 &&
    sitemapXml.includes("/guides/") &&
    sitemapXml.includes("/companies/nepal-hiking-team/") &&
    sitemapXml.includes("/best/everest-base-camp/");
  record("Discovery", "/sitemap.xml", sitemapOk, `HTTP ${sitemapRes.status}`);

  const llmsRes = await fetch(`${BASE_URL}/llms.txt`, { redirect: "manual" });
  const llmsTxt = await llmsRes.text();
  const llmsOk =
    llmsRes.status === 200 &&
    llmsTxt.includes("/guides/lukla-flight-delay-ramechhap-policy/") &&
    llmsTxt.includes("/research/nepal-trekking-transparency-report/") &&
    llmsTxt.includes("/datasets/tcn-operators-2027.csv");
  record("Discovery", "/llms.txt", llmsOk, `HTTP ${llmsRes.status}`);

  const datasetPaths = [
    "/datasets/tcn-operators-2027.csv",
    "/datasets/tcn-operators-2027.json",
    "/datasets/tcn-packages-2027.csv",
    "/datasets/tcn-packages-2027.json",
  ];
  for (const dp of datasetPaths) {
    const dsRes = await fetch(`${BASE_URL}${dp}`, { redirect: "manual" });
    const dsText = await dsRes.text();
    const ok = dsRes.status === 200 && dsText.length > 500;
    record("Open Data", dp, ok, `HTTP ${dsRes.status}, ${dsText.length} bytes`);
  }

  // Corrections API contract
  const badRes = await fetch(`${BASE_URL}/api/corrections/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companyName: "x" }),
  });
  record("API", "POST /api/corrections/ (invalid)", badRes.status === 400, `HTTP ${badRes.status}`);

  const validPayload = {
    companyName: "QA Dry-Run Trekking",
    affectedField: "TAAN Registration",
    proposedCorrection: "Automated SSR QA dry-run submission checking API validation contract.",
    evidenceUrl: "https://example.com/taan-record",
    submitterRole: "company_representative",
    contactEmail: "qa@example.com",
  };

  const honeypotRes = await fetch(`${BASE_URL}/api/corrections/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...validPayload, websiteHoneypot: "https://spam.example" }),
  });
  record(
    "API",
    "POST /api/corrections/ (honeypot)",
    honeypotRes.status === 200,
    `HTTP ${honeypotRes.status}`
  );

  const validRes = await fetch(`${BASE_URL}/api/corrections/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validPayload),
  });
  const validJson = (await validRes.json()) as { id?: string };
  const validOk = validRes.status === 201 && Boolean(validJson.id && /^TCN-COR-/.test(validJson.id));
  record(
    "API",
    "POST /api/corrections/ (valid)",
    validOk,
    `HTTP ${validRes.status}, id=${validJson.id ?? "missing"}`
  );

  // Admin moderation portal must render with noindex
  const adminRes = await fetch(`${BASE_URL}/admin/moderation/`, { redirect: "manual" });
  const adminHtml = await adminRes.text();
  const adminOk = adminRes.status === 200 && hasRobotsNoindex(adminHtml);
  record(
    "Admin Noindex",
    "/admin/moderation/",
    adminOk,
    `HTTP ${adminRes.status}, noindex=${hasRobotsNoindex(adminHtml)}`
  );

  // Reviews API contract
  const badRevRes = await fetch(`${BASE_URL}/api/reviews/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companyName: "x" }),
  });
  record("API", "POST /api/reviews/ (invalid)", badRevRes.status === 400, `HTTP ${badRevRes.status}`);

  const hpRevRes = await fetch(`${BASE_URL}/api/reviews/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ companyName: "Spam", websiteHoneypot: "https://spam.example" }),
  });
  record("API", "POST /api/reviews/ (honeypot)", hpRevRes.status === 200, `HTTP ${hpRevRes.status}`);

  // Company submissions API contract
  const badAddRes = await fetch(`${BASE_URL}/api/company-submissions/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ brandName: "x" }),
  });
  record(
    "API",
    "POST /api/company-submissions/ (invalid)",
    badAddRes.status === 400,
    `HTTP ${badAddRes.status}`
  );

  const hpAddRes = await fetch(`${BASE_URL}/api/company-submissions/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ brandName: "Spam", websiteHoneypot: "https://spam.example" }),
  });
  record(
    "API",
    "POST /api/company-submissions/ (honeypot)",
    hpAddRes.status === 200,
    `HTTP ${hpAddRes.status}`
  );

  // Operator reply API contract
  const badReplyRes = await fetch(`${BASE_URL}/api/reviews/reply/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewId: "x" }),
  });
  record(
    "API",
    "POST /api/reviews/reply/ (invalid)",
    badReplyRes.status === 400,
    `HTTP ${badReplyRes.status}`
  );

  const hpReplyRes = await fetch(`${BASE_URL}/api/reviews/reply/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewId: "TCN-REV-1234", websiteHoneypot: "https://spam.example" }),
  });
  record(
    "API",
    "POST /api/reviews/reply/ (honeypot)",
    hpReplyRes.status === 200,
    `HTTP ${hpReplyRes.status}`
  );

  // Admin API must reject unauthenticated requests
  const unauthAdminRes = await fetch(`${BASE_URL}/api/admin/moderation/`, { redirect: "manual" });
  record(
    "API",
    "GET /api/admin/moderation/ (unauth)",
    unauthAdminRes.status === 401,
    `HTTP ${unauthAdminRes.status}`
  );

  const unauthBlogRes = await fetch(`${BASE_URL}/api/admin/blog/`, { redirect: "manual" });
  record(
    "API",
    "GET /api/admin/blog/ (unauth)",
    unauthBlogRes.status === 401,
    `HTTP ${unauthBlogRes.status}`
  );
}

async function main() {
  let child: ChildProcess | null = null;
  let exitCode = 0;
  try {
    if (!EXTERNAL_BASE_URL) {
      const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
      child = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
        stdio: "ignore",
      });
      await waitForServer(`${BASE_URL}/`);
    }

    await runChecks();

    const passed = results.filter((r) => r.passed).length;
    const failed = results.filter((r) => !r.passed).length;
    console.log(`\n=== TCN Raw-SSR QA Summary (${BASE_URL}) ===`);
    console.log(`Total checks: ${results.length}`);
    console.log(`Passed:       ${passed}`);
    console.log(`Failed:       ${failed}`);

    if (failed > 0) {
      exitCode = 1;
    }
  } finally {
    stopChild(child);
  }
  process.exit(exitCode);
}

main().catch((err) => {
  console.error("QA runner crashed:", err);
  process.exit(1);
});
