/**
 * Searches Wikimedia Commons for public-domain / CC landscape Himalayan photos
 * and downloads them locally to public/images/.
 * Usage: npx tsx scripts/fetch-photos.ts [slot...]
 */
import fs from "fs";
import path from "path";

const USER_AGENT =
  "TrekkingCompaniesNepal/0.1 (https://www.trekkingcompaniesnepal.com; editorial use)";

interface SlotConfig {
  key: string;
  outRel: string;
  queries: string[];
  targetWidth: number;
  fallbackWidth: number;
  maxBytes: number;
  minRatio: number;
  alt: string;
}

const SLOTS: SlotConfig[] = [
  {
    key: "hero",
    outRel: "public/images/hero-everest.jpg",
    queries: [
      "Ama Dablam Nepal",
      "Kala Patthar Everest",
      "Khumbu valley Nepal",
    ],
    targetWidth: 1600,
    fallbackWidth: 1280,
    maxBytes: 700 * 1024,
    minRatio: 1.4,
    alt: "Himalayan peaks above the Khumbu Valley in Nepal",
  },
  {
    key: "everest-base-camp",
    outRel: "public/images/routes/everest-base-camp.jpg",
    queries: [
      "Everest Base Camp",
      "Gorakshep Everest Nepal",
      "Khumbu Glacier Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 500 * 1024,
    minRatio: 1.3,
    alt: "Everest Base Camp beside the Khumbu Glacier in Nepal",
  },
  {
    key: "annapurna-base-camp",
    outRel: "public/images/routes/annapurna-base-camp.jpg",
    queries: [
      "Annapurna Base Camp",
      "Annapurna Sanctuary",
      "Machapuchare Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 500 * 1024,
    minRatio: 1.3,
    alt: "Annapurna Sanctuary surrounding Annapurna Base Camp in Nepal",
  },
  {
    key: "annapurna-circuit",
    outRel: "public/images/routes/annapurna-circuit.jpg",
    queries: [
      "Gangapurna Lake Manang",
      "Tilicho Lake Nepal",
      "Annapurna III Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 500 * 1024,
    minRatio: 1.3,
    alt: "High mountain lake and peaks along the Annapurna Circuit in Nepal",
  },
  {
    key: "manaslu-circuit",
    outRel: "public/images/routes/manaslu-circuit.jpg",
    queries: [
      "Manaslu Samagaon Nepal landscape",
      "Larkya La pass Manaslu Circuit",
      "Mount Manaslu Birendra Lake Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 350 * 1024,
    minRatio: 1.3,
    alt: "Mount Manaslu rising above the upper Budhi Gandaki valley",
  },
  {
    key: "langtang-valley",
    outRel: "public/images/routes/langtang-valley.jpg",
    queries: [
      "Langtang Lirung Kyanjin Gompa valley",
      "Kyanjin Ri Langtang valley panorama",
      "Langtang National Park mountains Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 350 * 1024,
    minRatio: 1.3,
    alt: "Langtang Valley beneath snow-covered peaks in Langtang National Park",
  },
  {
    key: "upper-mustang",
    outRel: "public/images/routes/upper-mustang.jpg",
    queries: [
      "Lo Manthang",
      "Upper Mustang",
      "Mustang Nepal",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 450 * 1024,
    minRatio: 1.3,
    alt: "Eroded red cliffs and high Himalayan ridges in Upper Mustang, Nepal",
  },
  {
    key: "kanchenjunga",
    outRel: "public/images/routes/kanchenjunga.jpg",
    queries: [
      "Kangchenjunga",
      "Kanchenjunga",
      "Kangchenjunga sunrise",
    ],
    targetWidth: 1200,
    fallbackWidth: 1000,
    maxBytes: 450 * 1024,
    minRatio: 1.3,
    alt: "Snow-covered ridges of the Kanchenjunga massif in eastern Nepal",
  },
];

interface ExtMetaField {
  value?: string;
}

interface ImageInfo {
  url?: string;
  thumburl?: string;
  thumbwidth?: number;
  thumbheight?: number;
  width?: number;
  height?: number;
  mime?: string;
  descriptionurl?: string;
  extmetadata?: Record<string, ExtMetaField>;
}

interface CommonsPage {
  title: string;
  pageid: number;
  imageinfo?: ImageInfo[];
}

function stripHtml(input?: string): string {
  if (!input) return "";
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyLicense(shortName: string, usageTerms: string): { rank: number; label: string } | null {
  const s = `${shortName} ${usageTerms}`.toLowerCase();
  if (/public domain|\bpd-|\bpd\b/.test(s)) return { rank: 1, label: shortName.trim() || "Public domain" };
  if (/\bcc0\b|creative commons zero/.test(s)) return { rank: 2, label: shortName.trim() || "CC0" };
  const ccBy = s.match(/cc[\s-]by[\s-](2\.0|2\.5|3\.0|4\.0)(?!\s*-?\s*(?:nc|nd|sa))/);
  if (ccBy) return { rank: 3, label: `CC BY ${ccBy[1]}` };
  const ccBySa = s.match(/cc[\s-]by-sa[\s-](2\.0|2\.5|3\.0|4\.0)(?!\s*-?\s*(?:nc|nd))/);
  if (ccBySa) return { rank: 4, label: `CC BY-SA ${ccBySa[1]}` };
  return null;
}

function isBadTitle(title: string, desc: string): boolean {
  const hay = `${title} ${desc}`.toLowerCase();
  return /\b(map|diagram|chart|logo|poster|brochure|ticket|sign|passport|stamp|selfie|portrait|group photo|closeup|close-up|watermark|screenshot|collage|composite|sketch|painting|drawing|iss0|nasa|satellite|aerial|earth observation|flag|badge|plaque|toilet|garbage|trash|litter|inside|interior|room|menu|food|plate|hotel|signboard|memorial|grave|cemetery|crash|helicopter|langur|monkey|macaque|dog|cat|horse|yak|cow|goat|sheep|bird|eagle|vulture|flower|rhododendron|mushroom|insect|butterfly)\b/.test(
    hay
  );
}

interface CandidatePhoto {
  title: string;
  pageUrl: string;
  origUrl: string;
  origWidth: number;
  origHeight: number;
  thumbUrl?: string;
  licenseRank: number;
  license: string;
  licenseUrl: string;
  author: string;
  ratio: number;
}

async function searchCommons(query: string, width: number): Promise<CandidatePhoto[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: "20",
    gsrsearch: `${query} filetype:bitmap`,
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: String(width),
  });

  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) {
    throw new Error(`Commons API ${res.status} for "${query}"`);
  }
  const data = (await res.json()) as { query?: { pages?: Record<string, CommonsPage> } };
  const pages = Object.values(data.query?.pages ?? {});
  const out: CandidatePhoto[] = [];

  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info || !info.width || !info.height || !info.url) continue;
    if (info.mime !== "image/jpeg") continue;
    if (info.width < 2000) continue;
    const ratio = info.width / info.height;
    if (ratio <= 1.3 || ratio > 2.6) continue;

    const meta = info.extmetadata ?? {};
    const licShort = stripHtml(meta.LicenseShortName?.value);
    const usage = stripHtml(meta.UsageTerms?.value);
    const lic = classifyLicense(licShort, usage);
    if (!lic) continue;

    const desc = stripHtml(meta.ImageDescription?.value);
    if (isBadTitle(p.title, desc)) continue;

    const author =
      stripHtml(meta.Artist?.value) ||
      stripHtml(meta.Credit?.value) ||
      "Wikimedia Commons contributor";
    const licenseUrl =
      stripHtml(meta.LicenseUrl?.value) ||
      (lic.rank === 1
        ? "https://commons.wikimedia.org/wiki/Commons:Licensing"
        : "https://creativecommons.org/licenses/");

    out.push({
      title: p.title.replace(/^File:/, "").replace(/\.[^.]+$/, ""),
      pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
      origUrl: info.url,
      origWidth: info.width,
      origHeight: info.height,
      thumbUrl: info.thumburl,
      licenseRank: lic.rank,
      license: lic.label,
      licenseUrl,
      author,
      ratio,
    });
  }

  return out;
}

async function getThumbUrl(fileTitle: string, width: number): Promise<{ url: string; width: number; height: number } | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    titles: fileTitle.startsWith("File:") ? fileTitle : `File:${fileTitle}`,
    prop: "imageinfo",
    iiprop: "url|size",
    iiurlwidth: String(width),
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { query?: { pages?: Record<string, CommonsPage> } };
  const page = Object.values(data.query?.pages ?? {})[0];
  const info = page?.imageinfo?.[0];
  if (!info?.thumburl) return null;
  return {
    url: info.thumburl,
    width: info.thumbwidth ?? width,
    height: info.thumbheight ?? Math.round(width / 1.5),
  };
}

async function downloadImage(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

interface SavedPhoto {
  slot: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  bytes: number;
}

async function main() {
  const filterArgs = process.argv.slice(2);
  const targetSlots =
    filterArgs.length > 0 ? SLOTS.filter((s) => filterArgs.includes(s.key)) : SLOTS;

  const metaPath = path.join(process.cwd(), "src", "lib", "data", "photos.generated.json");
  let existing: Record<string, SavedPhoto> = {};
  if (fs.existsSync(metaPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(metaPath, "utf8")) as Record<string, SavedPhoto>;
    } catch {
      existing = {};
    }
  }

  const usedUrls = new Set<string>(
    Object.entries(existing)
      .filter(([k]) => !targetSlots.some((s) => s.key === k))
      .map(([, v]) => v.sourceUrl)
  );

  for (const slot of targetSlots) {
    console.log(`\nSearching for slot: ${slot.key}`);
    const pool: CandidatePhoto[] = [];
    const seenPage = new Set<string>();

    for (const q of slot.queries) {
      try {
        const items = await searchCommons(q, slot.targetWidth);
        console.log(`  query "${q}" -> ${items.length} usable candidates`);
        for (const item of items) {
          if (seenPage.has(item.pageUrl) || usedUrls.has(item.pageUrl)) continue;
          if (item.ratio < slot.minRatio) continue;
          seenPage.add(item.pageUrl);
          pool.push(item);
        }
      } catch (err) {
        console.log(`  query "${q}" error: ${(err as Error).message}`);
      }
    }

    // Prefer license rank first, then higher resolution & ideal aspect ratio
    pool.sort((a, b) => {
      if (a.licenseRank !== b.licenseRank) return a.licenseRank - b.licenseRank;
      return b.origWidth - a.origWidth;
    });

    // Save top candidate that fits size budget (trying targetWidth then fallbackWidth)
    let saved: SavedPhoto | null = null;
    for (const cand of pool.slice(0, 12)) {
      const widthsToTry = [slot.targetWidth, slot.fallbackWidth];
      for (const w of widthsToTry) {
        try {
          const t = await getThumbUrl(path.basename(decodeURIComponent(cand.pageUrl)), w);
          const url = t?.url ?? (w === slot.targetWidth ? cand.thumbUrl : undefined);
          if (!url) continue;
          const buf = await downloadImage(url);
          if (buf.length > slot.maxBytes && w === slot.targetWidth) {
            console.log(`  skip ${cand.title} @${w}px (${Math.round(buf.length / 1024)}KB > ${Math.round(slot.maxBytes / 1024)}KB), trying fallback`);
            continue;
          }
          if (buf.length > slot.maxBytes * 1.4) {
            console.log(`  skip ${cand.title} @${w}px too heavy (${Math.round(buf.length / 1024)}KB)`);
            continue;
          }
          if (buf.length < 25_000) continue;

          const absOut = path.join(process.cwd(), slot.outRel);
          fs.mkdirSync(path.dirname(absOut), { recursive: true });
          fs.writeFileSync(absOut, buf);

          const height = t?.height ?? Math.round(w / cand.ratio);
          const actualWidth = t?.width ?? w;
          saved = {
            slot: slot.key,
            src: `/${slot.outRel.replace(/^public\//, "")}`,
            width: actualWidth,
            height,
            alt: slot.alt,
            title: cand.title,
            author: cand.author,
            license: cand.license,
            licenseUrl: cand.licenseUrl,
            sourceUrl: cand.pageUrl,
            bytes: buf.length,
          };
          usedUrls.add(cand.pageUrl);
          console.log(
            `  SAVED ${slot.key}: "${cand.title}" | ${cand.license} | by ${cand.author} | ${actualWidth}x${height} | ${Math.round(buf.length / 1024)}KB`
          );
          break;
        } catch (err) {
          console.log(`  download fail ${cand.title} @${w}px: ${(err as Error).message}`);
        }
      }
      if (saved) break;
    }

    if (saved) {
      existing[slot.key] = saved;
    } else {
      console.log(`  FAIL: no acceptable photo found for ${slot.key}`);
    }
  }

  fs.mkdirSync(path.dirname(metaPath), { recursive: true });
  fs.writeFileSync(metaPath, JSON.stringify(existing, null, 2) + "\n", "utf8");
  console.log(`\nSaved ${Object.keys(existing).length} / ${SLOTS.length} photo slots.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
