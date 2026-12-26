import type { EnrichedCompany } from "./repository";

export interface BestHubConfig {
  slug: string;
  title: string;
  shortTitle: string;
  category: "route" | "commercial" | "traveler" | "location";
  eyebrow: string;
  summary: string;
  qualifyingCriteria: string[];
  filter: (company: EnrichedCompany) => boolean;
  faqs: Array<{ question: string; answer: string }>;
}

export const BEST_HUBS: BestHubConfig[] = [
  {
    slug: "everest-base-camp",
    title: "Best Everest Base Camp Trekking Companies",
    shortTitle: "Everest Base Camp",
    category: "route",
    eyebrow: "Route Comparison · Khumbu Region",
    summary:
      "Comparing local and international operators running Everest Base Camp treks using estimated all-in USD costs, acclimatisation rest-day checks, and Ramechhap flight-transfer disclosures.",
    qualifyingCriteria: [
      "Published Everest Base Camp itinerary and pricing details",
      "Clear disclosure of Lukla flights and peak-season Ramechhap transfers",
      "Conservative acclimatisation pacing (12+ days and 2+ rest days highlighted)",
    ],
    filter: (c) => c.routeSlugs.includes("everest-base-camp"),
    faqs: [
      {
        question: "Why do Everest Base Camp package prices range from $1,275 to $3,500+?",
        answer:
          "Headline quotes hide major inclusion gaps: some operators exclude Kathmandu hotels or daily trail meals (~$32/day, e.g., G Adventures explicitly advises $360–$470 extra), plus hot showers/Wi-Fi/charging and customary tips, while luxury operators add Yeti Mountain Home lodge networks and helicopter returns.",
      },
      {
        question: "Are Ramechhap (Manthali) road transfers included in EBC quotes?",
        answer:
          "Not always. During peak spring and autumn windows, Lukla flights regularly divert from Kathmandu to Manthali (Ramechhap), adding a 4–5 hour drive each way. Always verify transfer and weather-delay hotel coverage before wiring a deposit.",
      },
    ],
  },
  {
    slug: "annapurna-base-camp",
    title: "Best Annapurna Base Camp Trekking Companies",
    shortTitle: "Annapurna Base Camp",
    category: "route",
    eyebrow: "Route Comparison · Annapurna Region",
    summary:
      "Operators offering Annapurna Base Camp treks, comparing Pokhara local specialists against Kathmandu and international operators across ACAP permits, lodge standards, and estimated all-in costs.",
    qualifyingCriteria: [
      "Active Annapurna Base Camp route coverage",
      "Verified ACAP compliance and licensed-guide requirement (mandatory since 2023)",
      "Clear Kathmandu–Pokhara flight vs. overland transport disclosure",
    ],
    filter: (c) => c.routeSlugs.includes("annapurna-base-camp"),
    faqs: [
      {
        question: "Is a licensed guide mandatory for Annapurna Base Camp?",
        answer:
          "Yes. Nepal strictly enforces the licensed-guide rule inside the Annapurna Conservation Area (ACAP) via checkpoint QR verification; arrange guides through a registered trekking agency.",
      },
    ],
  },
  {
    slug: "annapurna-circuit",
    title: "Best Annapurna Circuit Trekking Companies",
    shortTitle: "Annapurna Circuit",
    category: "route",
    eyebrow: "Route Comparison · Thorong La (5,416m)",
    summary:
      "Evaluate audited operators covering the classic Annapurna Circuit and Thorong La Pass, highlighting acclimatization pacing in Manang, group-size caps, and full inclusion breakdowns.",
    qualifyingCriteria: [
      "Published Annapurna Circuit route coverage",
      "Clear jeep/bus trailhead transport and return logistics",
      "Acclimatization stop in Manang recommended above 3,500m",
    ],
    filter: (c) => c.routeSlugs.includes("annapurna-circuit"),
    faqs: [
      {
        question: "What is the main difference between Pokhara and international Annapurna operators?",
        answer:
          "Direct Pokhara and Kathmandu agencies typically cost $1,200–$2,000 less because they avoid overseas marketing overhead and subcontracting layers; international operators provide home-country consumer financial bonding.",
      },
    ],
  },
  {
    slug: "manaslu-circuit",
    title: "Best Manaslu Circuit Trekking Companies",
    shortTitle: "Manaslu Circuit",
    category: "route",
    eyebrow: "Restricted Area Comparison · Larkya La (5,106m)",
    summary:
      "Manaslu accounts for over 53% of Nepal's restricted-area trekking permits. Compare audited agencies verified for Restricted Area Permit handling, Samagaun acclimatization, and March 2026 solo-permit updates.",
    qualifyingCriteria: [
      "Active Manaslu Circuit route operation",
      "Documented Immigration RAP processing capability (Nepal agency or disclosed DMC)",
      "Acclimatization pacing around Samagaun before Larkya La Pass",
    ],
    filter: (c) => c.routeSlugs.includes("manaslu-circuit"),
    faqs: [
      {
        question: "Can solo trekkers book Manaslu Circuit in 2026–2027?",
        answer:
          "Yes — following Nepal's March 2026 policy update, solo foreign trekkers can apply for Restricted Area Permits (RAP) without a second companion, though hiring a government-licensed guide through a registered agency remains strictly mandatory.",
      },
    ],
  },
  {
    slug: "langtang-valley",
    title: "Best Langtang Valley Trekking Companies",
    shortTitle: "Langtang Valley",
    category: "route",
    eyebrow: "Route Comparison · Langtang National Park",
    summary:
      "Compare trekking companies running shorter, culturally rich Langtang Valley itineraries out of Kathmandu—with clear overland transport, permit, and guide-licensing disclosures.",
    qualifyingCriteria: [
      "Active Langtang Valley route operation",
      "Mandatory licensed guide and Langtang National Park permit compliance",
      "Transparent Syabrubesi jeep vs. bus transport terms",
    ],
    filter: (c) => c.routeSlugs.includes("langtang-valley"),
    faqs: [
      {
        question: "Is Langtang a good alternative to Everest Base Camp for beginners?",
        answer:
          "Yes. Langtang requires no domestic flights (avoiding Lukla weather delays), typically takes 7–10 days, and offers lower overall estimated all-in trip costs.",
      },
    ],
  },
  {
    slug: "upper-mustang",
    title: "Best Upper Mustang Trekking Companies",
    shortTitle: "Upper Mustang",
    category: "route",
    eyebrow: "Restricted Area Comparison · Former Kingdom of Lo (4,230m)",
    summary:
      "Compare local and international agencies running Upper Mustang treks across Nepal's rain-shadow Tibetan-culture desert, highlighting statutory Restricted Area Permit fees ($50/day), Jomsom flight vs. 4WD jeep backups, and all-in USD costs.",
    qualifyingCriteria: [
      "Active Upper Mustang itinerary and restricted-area permit handling",
      "Clear disclosure of Upper Mustang RAP ($50/day; $500 10-day baseline) and ACAP permits",
      "Documented Pokhara–Jomsom flight vs. overland 4WD jeep weather-backup plan",
    ],
    filter: (c) => c.routeSlugs.includes("upper-mustang"),
    faqs: [
      {
        question: "How much is the Upper Mustang Restricted Area Permit (RAP) in 2026–2027?",
        answer:
          "Upper Mustang carries Nepal's highest trekking permit fee: USD $50 per person per day inside the restricted area north of Kagbeni (traditionally quoted as a $500 10-day block), plus the Annapurna Conservation Area Permit (ACAP). Always confirm whether your agency quote includes the exact number of restricted days.",
      },
      {
        question: "Can solo trekkers book Upper Mustang in 2026–2027?",
        answer:
          "Following Nepal's policy updates removing the old 2-person minimum group rule, solo foreign trekkers can apply for a Restricted Area Permit through a government-registered Nepal trekking agency, though hiring a licensed guide remains strictly mandatory.",
      },
    ],
  },
  {
    slug: "kanchenjunga",
    title: "Best Kanchenjunga Trekking Companies",
    shortTitle: "Kanchenjunga",
    category: "route",
    eyebrow: "Restricted Area Comparison · Far East Nepal (5,143m)",
    summary:
      "Evaluate operators running remote Kanchenjunga North & South Base Camp treks around the world's third-highest peak, comparing 3-week Restricted Area Permits, Bhadrapur flight vs. overland transit, and evacuation protocols.",
    qualifyingCriteria: [
      "Active Kanchenjunga Base Camp or full circuit itinerary",
      "Immigration RAP ($20/week for first 4 weeks) and KCAP permit handling",
      "Clear Bhadrapur flight vs. road transfer logistics and remote evacuation readiness",
    ],
    filter: (c) => c.routeSlugs.includes("kanchenjunga"),
    faqs: [
      {
        question: "What permits are required for the Kanchenjunga Base Camp Trek?",
        answer:
          "Foreign trekkers require the Kanchenjunga Restricted Area Permit ($20/week per person for the first 4 weeks, $25/week thereafter), the Kanchenjunga Conservation Area Permit (KCAP), and a licensed guide arranged through a registered Nepal trekking agency.",
      },
      {
        question: "Why do Kanchenjunga package prices vary so widely ($1,575–$3,500+)?",
        answer:
          "The biggest cost swings come from domestic Kathmandu–Bhadrapur flights versus 2-day overland jeep rides, full-board trail meals across 19–23 days, porter staffing, and whether the trip covers North Base Camp only or both North and South Base Camps.",
      },
    ],
  },
  {
    slug: "local-operators",
    title: "Best Local Trekking Companies in Nepal",
    shortTitle: "Local Operators",
    category: "commercial",
    eyebrow: "Direct Nepal Ground Operators",
    summary:
      "Nepal-registered, locally operated agencies in Kathmandu and Pokhara—eliminating international reseller markups while keeping verified legal accountability and physical office presence.",
    qualifyingCriteria: [
      "Registered and operating directly out of Nepal (no overseas reseller markup)",
      "Documented TAAN or TAAN Pokhara membership (where available)",
      "Physical Kathmandu or Pokhara office details",
    ],
    filter: (c) => c.operatorRole === "direct_nepal_operator",
    faqs: [
      {
        question: "How much can travelers save by booking a direct Nepal trekking agency?",
        answer:
          "On standard 14-day Everest Base Camp packages, direct Nepal operators typically charge $1,200–$2,200 USD compared with $3,000–$5,800+ for comparable Western reseller packages.",
      },
    ],
  },
  {
    slug: "budget",
    title: "Best Budget Trekking Companies in Nepal",
    shortTitle: "Budget & Value",
    category: "commercial",
    eyebrow: "True All-In Value Comparison",
    summary:
      "Value-oriented operators evaluated by estimated all-in USD cost rather than headline quotes that leave out major extras such as Ramechhap transfers, trail meals, or mandatory permits.",
    qualifyingCriteria: [
      "Budget or competitive mid-range estimated all-in cost",
      "Missing inclusions flagged upfront instead of hidden in fine print",
    ],
    filter: (c) => c.budgetTier === "budget" || c.budgetTier === "mid_range",
    faqs: [
      {
        question: "What hidden costs appear most often in budget Nepal trek quotes?",
        answer:
          "Trail meals ($25–$35/day), Ramechhap transfers (~$70), Kathmandu hotel nights, hot showers/Wi-Fi/device charging ($115–$220 total), and customary guide/porter tips ($95–$160+).",
      },
    ],
  },
  {
    slug: "luxury",
    title: "Best Luxury Trekking Companies in Nepal",
    shortTitle: "Luxury Trekking",
    category: "commercial",
    eyebrow: "True Luxury Lodges & Private Support",
    summary:
      "Operators verified for upgraded/true mountain-lodge network accommodations, helicopter-supported options, supplemental oxygen standards, and generous weather-delay coverage.",
    qualifyingCriteria: [
      "True luxury lodge or upgraded teahouse network capability clearly distinguished",
      "Private departures & high guide-to-client support ratios",
    ],
    filter: (c) => c.budgetTier === "luxury" || c.budgetTier === "premium" || c.lodgeTier === "true_luxury_lodge",
    faqs: [
      {
        question: "How do you spot fake 'luxury' trekking packages in Nepal?",
        answer:
          "Ask the operator to name the exact mountain lodges by village. True luxury itineraries reserve dedicated mountain-lodge networks rather than standard teahouses with attached cold-water bathrooms.",
      },
    ],
  },
  {
    slug: "beginners",
    title: "Best Trekking Companies in Nepal for Beginners",
    shortTitle: "Beginners",
    category: "traveler",
    eyebrow: "First-Time Himalayan Trekkers",
    summary:
      "Operators well-suited to first-time high-altitude trekkers prioritizing transparent inclusions, conservative acclimatisation rest days, and structured pre-trip support.",
    qualifyingCriteria: [
      "Documented beginner suitability or structured pre-trip briefings",
      "Conservative acclimatization pacing prioritized",
    ],
    filter: (c) => c.travelerSegments.includes("beginners"),
    faqs: [
      {
        question: "Should a beginner choose a local or international trekking company?",
        answer:
          "Either can execute safely if properly vetted. Choose a vetted local agency for direct value and flexibility, or a bonded international operator if home-country financial protection and fixed social group departures are essential.",
      },
    ],
  },
  {
    slug: "solo-travelers",
    title: "Best Trekking Companies in Nepal for Solo Travelers",
    shortTitle: "Solo Travelers",
    category: "traveler",
    eyebrow: "Private & Small-Group Solo Compliance",
    summary:
      "Compare agencies supporting solo trekkers transparently under Nepal's mandatory licensed-guide rules—covering single supplements, group-join options, and March 2026 solo Restricted Area Permits.",
    qualifyingCriteria: [
      "Explicit solo/private or small-group join availability",
      "Single-supplement transparency where published",
    ],
    filter: (c) => c.travelerSegments.includes("solo-travelers"),
    faqs: [
      {
        question: "Are solo travelers penalized with single supplements?",
        answer:
          "Policies vary widely—some agencies charge $160–$680 for guaranteed private rooms, while small-group specialists waive single supplements if you accept matched-share lodging.",
      },
    ],
  },
  {
    slug: "women-travelers",
    title: "Best Trekking Companies in Nepal for Women Travelers",
    shortTitle: "Women Travelers",
    category: "traveler",
    eyebrow: "Female Guides & Women-Led Operators",
    summary:
      "Operators with verified women-led leadership or disclosed female-guide availability, transparent safeguarding policies, and accountable physical office support.",
    qualifyingCriteria: [
      "Verified female-guide availability, women-led flag, or explicit company disclosure",
      "Verified commercial office accountability",
    ],
    filter: (c) => c.womenLed || c.femaleGuideStatus === "verified" || c.femaleGuideStatus === "company_disclosed",
    faqs: [
      {
        question: "How far in advance should solo women book a female guide?",
        answer:
          "Trained female trekking guides are in high demand during October–November and March–April; booking 4–6 months ahead improves guaranteed availability on Everest and Manaslu routes.",
      },
    ],
  },
  {
    slug: "kathmandu",
    title: "Best Trekking Companies in Kathmandu",
    shortTitle: "Kathmandu",
    category: "location",
    eyebrow: "Thamel, Paknajol & Lazimpat Operators",
    summary:
      "Audited trekking agencies headquartered in Kathmandu—ideal for Everest Base Camp, Manaslu, Langtang, and restricted-area permit processing.",
    qualifyingCriteria: [
      "Headquartered in Kathmandu",
      "Documented office location status",
    ],
    filter: (c) => c.hqCity.toLowerCase() === "kathmandu",
    faqs: [
      {
        question: "Why verify a physical Kathmandu office before paying a deposit?",
        answer:
          "A corroborated physical office separates accountable, registered tour operators from temporary WhatsApp-only freelance brokers.",
      },
    ],
  },
  {
    slug: "pokhara",
    title: "Best Trekking Companies in Pokhara",
    shortTitle: "Pokhara",
    category: "location",
    eyebrow: "Lakeside & Annapurna Specialists",
    summary:
      "Audited agencies based in Pokhara with direct proximity to Annapurna Base Camp, Annapurna Circuit, and regional TAAN Pokhara registration.",
    qualifyingCriteria: [
      "Headquartered in Pokhara",
      "Direct Annapurna region operating base",
    ],
    filter: (c) => c.hqCity.toLowerCase() === "pokhara",
    faqs: [
      {
        question: "Do Pokhara operators also run Everest and Manaslu treks?",
        answer:
          "Many established Pokhara agencies coordinate Everest, Manaslu, and Langtang departures alongside their core Annapurna routes using partner desks or staff in Kathmandu.",
      },
    ],
  },
];

export function getBestHubBySlug(slug: string): BestHubConfig | undefined {
  return BEST_HUBS.find((h) => h.slug === slug);
}
