/**
 * Fetches official brand logos/icons from each operator's own website.
 * Usage: npx tsx scripts/fetch-logos.ts
 */
import fs from "fs";
import path from "path";
import { loadDataset } from "../src/lib/data/repository";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const FETCH_TIMEOUT_MS = 15_000;
const FETCHED_AT = "2026-12-25";
const OUT_DIR = path.join(process.cwd(), "public", "logos");
const MANIFEST_PATH = path.join(process.cwd(), "src", "lib", "data", "logos.generated.json");

interface Candidate {
  url: string;
  kind: "apple-touch-icon" | "icon-svg" | "icon-png" | "img-logo" | "root-apple-touch-icon";
  priority: number;
  sizeScore: number;
}

interface SavedEntry {
  file: string;
  sourceUrl: string;
  kind: Candidate["kind"];
  fetchedAt: string;
}

function parseAttrs(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(tag)) !== null) {
    const key = match[1].toLowerCase();
    const val = (match[2] ?? match[3] ?? match[4] ?? "").trim();
    attrs[key] = val.replace(/&amp;/g, "&");
  }
  return attrs;
}

function maxSizeFromAttr(sizesAttr?: string): number {
  if (!sizesAttr) return 0;
  const nums = sizesAttr
    .toLowerCase()
    .split(/\s+/)
    .map((part) => {
      const m = part.match(/^(\d+)x(\d+)$/);
      return m ? Math.min(Number(m[1]), Number(m[2])) : 0;
    });
  return Math.max(0, ...nums);
}

function resolveSafe(raw: string, base: string): string | null {
  if (!raw || raw.startsWith("data:") || raw.startsWith("javascript:")) return null;
  try {
    const u = new URL(raw, base);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (u.pathname.toLowerCase().endsWith(".ico")) return null;
    return u.href;
  } catch {
    return null;
  }
}

function extractCandidates(html: string, baseUrl: string): Candidate[] {
  const candidates: Candidate[] = [];
  const seen = new Set<string>();

  const push = (
    rawUrl: string | undefined,
    kind: Candidate["kind"],
    priority: number,
    sizeScore = 0
  ) => {
    if (!rawUrl) return;
    const resolved = resolveSafe(rawUrl, baseUrl);
    if (!resolved || seen.has(resolved)) return;
    seen.add(resolved);
    candidates.push({ url: resolved, kind, priority, sizeScore });
  };

  // <link> tags
  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    const attrs = parseAttrs(tag);
    const rel = (attrs.rel ?? "").toLowerCase();
    const href = attrs.href;
    const type = (attrs.type ?? "").toLowerCase();
    if (!href || !rel) continue;

    const size = maxSizeFromAttr(attrs.sizes);
    const hrefLower = href.split("?")[0].toLowerCase();

    if (rel.includes("apple-touch-icon")) {
      push(href, "apple-touch-icon", 1, size || 180);
    } else if (rel.includes("icon")) {
      if (type.includes("svg") || hrefLower.endsWith(".svg")) {
        push(href, "icon-svg", 2, 512);
      } else if ((type.includes("png") || hrefLower.endsWith(".png")) && size >= 96) {
        push(href, "icon-png", 3, size);
      }
    }
  }

  // <img> tags referencing "logo"
  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const tag of imgTags) {
    const attrs = parseAttrs(tag);
    const src = attrs.src || attrs["data-src"] || attrs["data-lazy-src"];
    if (!src) continue;
    const hay = `${attrs.class ?? ""} ${attrs.id ?? ""} ${attrs.alt ?? ""} ${src}`.toLowerCase();
    if (!hay.includes("logo")) continue;
    if (/payment|visa|mastercard|paypal|stripe|tripadvisor|trustpilot|google|partner|badge|award|certif|footer-pay|ssl| Norton|mcafee/i.test(hay)) {
      continue;
    }

    const pathOnly = src.split("?")[0].split("#")[0].toLowerCase();
    if (pathOnly.endsWith(".svg") || pathOnly.endsWith(".png") || pathOnly.endsWith(".webp")) {
      const extBonus = pathOnly.endsWith(".svg") ? 3 : pathOnly.endsWith(".png") ? 2 : 1;
      const headerHint = /site-logo|brand|header|main-logo|custom-logo|navbar/i.test(hay) ? 10 : 0;
      push(src, "img-logo", 4, headerHint + extBonus);
    }
  }

  // Root /apple-touch-icon.png fallback
  try {
    const origin = new URL(baseUrl).origin;
    push(`${origin}/apple-touch-icon.png`, "root-apple-touch-icon", 5, 180);
  } catch {
    // ignore
  }

  return candidates.sort((a, b) => a.priority - b.priority || b.sizeScore - a.sizeScore);
}

async function fetchWithTimeout(url: string, accept: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: accept,
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function detectFormat(
  buf: Buffer,
  contentType: string,
  url: string
): { ext: "png" | "svg" | "webp" | "jpg"; ok: boolean; reason?: string } {
  const ct = contentType.toLowerCase();
  const pathLower = url.split("?")[0].split("#")[0].toLowerCase();

  if (buf.length <= 500) {
    return { ext: "png", ok: false, reason: `too small (${buf.length} bytes)` };
  }
  if (buf.length > 2 * 1024 * 1024) {
    return { ext: "png", ok: false, reason: `too large (${buf.length} bytes)` };
  }

  // PNG magic
  if (
    buf.length >= 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    if (w < 64 || h < 64) {
      return { ext: "png", ok: false, reason: `PNG too small (${w}x${h})` };
    }
    if (!ct.startsWith("image/")) {
      return { ext: "png", ok: false, reason: `non-image content-type (${ct})` };
    }
    return { ext: "png", ok: true };
  }

  // JPEG magic
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    if (!ct.startsWith("image/")) {
      return { ext: "jpg", ok: false, reason: `non-image content-type (${ct})` };
    }
    return { ext: "jpg", ok: true };
  }

  // WEBP magic
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    if (!ct.startsWith("image/")) {
      return { ext: "webp", ok: false, reason: `non-image content-type (${ct})` };
    }
    return { ext: "webp", ok: true };
  }

  // SVG check
  const head = buf.subarray(0, 512).toString("utf8").trimStart().toLowerCase();
  if (
    (ct.includes("svg") || pathLower.endsWith(".svg")) &&
    ct.startsWith("image/") &&
    (head.startsWith("<svg") || head.startsWith("<?xml") || head.includes("<svg")) &&
    !head.includes("<!doctype html") &&
    !head.includes("<html")
  ) {
    // Skip white-only SVGs that disappear on light card backgrounds
    const svgText = buf.toString("utf8");
    const fills = [...svgText.matchAll(/fill\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1].toLowerCase().trim());
    const nonNoneFills = fills.filter((f) => f !== "none" && f !== "transparent");
    const nonWhiteFills = nonNoneFills.filter(
      (f) => f !== "#fff" && f !== "#ffffff" && f !== "white" && f !== "currentcolor"
    );
    if (nonNoneFills.length > 0 && nonWhiteFills.length === 0) {
      return { ext: "svg", ok: false, reason: "all-white SVG" };
    }
    if (/white/i.test(pathLower) && nonWhiteFills.length === 0) {
      return { ext: "svg", ok: false, reason: "white-variant SVG" };
    }
    return { ext: "svg", ok: true };
  }

  return { ext: "png", ok: false, reason: `unsupported/invalid image (${ct || "no ct"})` };
}

async function processCompany(slug: string, websiteUrl: string): Promise<SavedEntry | { error: string }> {
  let html = "";
  let finalUrl = websiteUrl;

  try {
    const res = await fetchWithTimeout(
      websiteUrl,
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    );
    if (!res.ok) {
      // Still try root apple-touch-icon even if homepage blocked
      finalUrl = res.url || websiteUrl;
    } else {
      finalUrl = res.url || websiteUrl;
      html = await res.text();
    }
  } catch (err) {
    return { error: `HTML fetch failed: ${(err as Error).message}` };
  }

  const candidates = html
    ? extractCandidates(html, finalUrl)
    : (() => {
        try {
          const origin = new URL(finalUrl).origin;
          return [
            {
              url: `${origin}/apple-touch-icon.png`,
              kind: "root-apple-touch-icon" as const,
              priority: 5,
              sizeScore: 180,
            },
          ];
        } catch {
          return [];
        }
      })();

  if (candidates.length === 0) {
    return { error: "no logo/icon candidates found in HTML" };
  }

  const reasons: string[] = [];
  for (const cand of candidates.slice(0, 10)) {
    try {
      const imgRes = await fetchWithTimeout(cand.url, "image/webp,image/png,image/svg+xml,image/jpeg,image/*,*/*;q=0.8");
      if (imgRes.status !== 200) {
        reasons.push(`${cand.kind}:${imgRes.status}`);
        continue;
      }
      const ct = imgRes.headers.get("content-type") ?? "";
      if (!ct.toLowerCase().startsWith("image/")) {
        reasons.push(`${cand.kind}:ct=${ct.split(";")[0]}`);
        continue;
      }
      const ab = await imgRes.arrayBuffer();
      const buf = Buffer.from(ab);
      const check = detectFormat(buf, ct, cand.url);
      if (!check.ok) {
        reasons.push(`${cand.kind}:${check.reason}`);
        continue;
      }

      const fileName = `${slug}.${check.ext}`;
      // Remove any stale file for same slug with different extension
      for (const oldExt of ["png", "svg", "webp", "jpg"]) {
        const oldPath = path.join(OUT_DIR, `${slug}.${oldExt}`);
        if (fs.existsSync(oldPath) && oldExt !== check.ext) {
          fs.unlinkSync(oldPath);
        }
      }
      fs.writeFileSync(path.join(OUT_DIR, fileName), buf);
      return {
        file: `/logos/${fileName}`,
        sourceUrl: cand.url,
        kind: cand.kind,
        fetchedAt: FETCHED_AT,
      };
    } catch (err) {
      reasons.push(`${cand.kind}:err=${(err as Error).name}`);
    }
  }

  return { error: `all candidates failed (${reasons.slice(0, 4).join(", ")})` };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const dataset = loadDataset();
  const filterSlugs = process.argv.slice(2);
  const companies =
    filterSlugs.length > 0
      ? dataset.companies.filter((c) => filterSlugs.includes(c.slug))
      : dataset.companies;

  const saved: Record<string, SavedEntry> = {};
  const failures: Record<string, string> = {};

  if (filterSlugs.length > 0 && fs.existsSync(MANIFEST_PATH)) {
    const prev = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as Record<string, unknown>;
    for (const [k, v] of Object.entries(prev)) {
      if (k === "_failures" && v && typeof v === "object") {
        Object.assign(failures, v);
      } else if (!filterSlugs.includes(k) && v && typeof v === "object") {
        saved[k] = v as SavedEntry;
      }
    }
    for (const s of filterSlugs) {
      delete failures[s];
      delete saved[s];
    }
  }

  // Process with mild concurrency (5 at a time)
  const batchSize = 5;
  for (let i = 0; i < companies.length; i += batchSize) {
    const batch = companies.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (c) => {
        if (!c.websiteUrl) {
          return { slug: c.slug, result: { error: "missing websiteUrl" } as const };
        }
        const result = await processCompany(c.slug, c.websiteUrl);
        return { slug: c.slug, result };
      })
    );

    for (const { slug, result } of results) {
      if ("error" in result) {
        failures[slug] = result.error;
        console.log(`  FAIL  ${slug}: ${result.error}`);
      } else {
        saved[slug] = result;
        console.log(`  OK    ${slug} -> ${result.file} (${result.kind})`);
      }
    }
  }

  const manifest: Record<string, unknown> = {
    ...saved,
    _failures: failures,
  };

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");

  const savedCount = Object.keys(saved).length;
  console.log(`\n${savedCount} of ${dataset.companies.length} logos saved`);
  console.log(`Failures: ${Object.keys(failures).length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
