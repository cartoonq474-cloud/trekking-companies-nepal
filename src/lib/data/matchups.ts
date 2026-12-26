export interface EditorialMatchup {
  slug: string;
  slugA: string;
  slugB: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  verdictSummary: string;
  keyDifferences: string[];
  chooseAIf: string[];
  chooseBIf: string[];
  faqs: Array<{ question: string; answer: string }>;
  updatedAt: string;
}

/**
 * Curated editorial matchups.
 * Strict canonical slug rule (Decision #25): alphabetical slugA < slugB.
 */
export const CURATED_MATCHUPS: EditorialMatchup[] = [
  {
    slug: "ace-the-himalaya-vs-nepal-hiking-team",
    slugA: "ace-the-himalaya",
    slugB: "nepal-hiking-team",
    title: "Ace the Himalaya vs. Nepal Hiking Team",
    subtitle: "Two established Kathmandu direct operators compared on mid-range EBC value and public disclosures.",
    metaDescription:
      "Side-by-side comparison of Ace the Himalaya vs. Nepal Hiking Team: estimated all-in EBC costs, drinking water inclusions, disclosed licenses, and pacing.",
    verdictSummary:
      "Both operators compete directly as Kathmandu-based mid-range Nepal agencies with 14-day, 2-rest-day Everest Base Camp packages and closely matched headline quotes (~$1,450 vs. ~$1,475). Ace the Himalaya publishes drinking water as included in its baseline quote, while Nepal Hiking Team publishes granular tiered group-size pricing and discloses DoT License No. 1033.",
    keyDifferences: [
      "Headline and estimated all-in EBC pricing sit very close together — compare the exact inclusion rows (drinking water, Kathmandu hotel nights, and group-size tier) rather than headline USD alone.",
      "Nepal Hiking Team discloses tiered group discounts (solo down to 11–15 pax) plus Department of Tourism License No. 1033 on its public site.",
      "Ace the Himalaya highlights included safe drinking water in its reviewed EBC package scope, reducing trail out-of-pocket spend.",
      "Both leave Lukla/Ramechhap extra weather-delay hotel night caps undocumented in summary pages — request written confirmation prior to deposit.",
    ],
    chooseAIf: [
      "You want safe drinking water bundled into your standard 14-day EBC quote.",
      "You prefer comparing group-departure scheduling across a well-known Kathmandu operator.",
      "You plan to confirm OCR/TAAN registration numbers and delay clauses directly prior to deposit.",
    ],
    chooseBIf: [
      "You want transparent tiered group-size EBC pricing (1 pax up to 11–15 pax).",
      "You value an operator publishing explicit Department of Tourism license details (No. 1033) and pulse-oximeter monitoring.",
      "You want flexibility between 14-day short EBC and 16-day standard pacing options.",
    ],
    faqs: [
      {
        question: "Which is cheaper after comparing inclusions: Ace the Himalaya or Nepal Hiking Team?",
        answer:
          "Their estimated all-in Everest Base Camp totals are nearly identical; verify exact departure group size, drinking water, and current seasonal discounts before deciding.",
      },
      {
        question: "Do both operators build in recommended rest days on Everest Base Camp?",
        answer:
          "Yes. Both benchmark 14-day Everest Base Camp packages include 2 acclimatization rest days, meeting the standard ≥12-day / ≥2-rest-day mountain-medicine guideline.",
      },
    ],
    updatedAt: "2026-12-25",
  },
  {
    slug: "g-adventures-vs-intrepid-travel",
    slugA: "g-adventures",
    slugB: "intrepid-travel",
    title: "G Adventures vs. Intrepid Travel",
    subtitle: "Global small-group adventure brands compared on all-in EBC cost, meals, and B-Corp status.",
    metaDescription:
      "G Adventures vs. Intrepid Travel for Nepal trekking: compare estimated all-in EBC cost, excluded trail meals, Certified B-Corp status, and local partner delivery.",
    verdictSummary:
      "Both G Adventures and Intrepid Travel operate as major international brands coordinating Nepal ground logistics via local operators rather than selling direct Kathmandu-priced teahouse quotes. Intrepid Travel holds Certified B Corporation verification, while G Adventures explicitly discloses that most trail meals are excluded from its base rate — creating a major gap between the advertised price and real all-in spend.",
    keyDifferences: [
      "Meal exclusions drive a sharp gap between advertised and estimated all-in cost on G Adventures' base EBC package, where most daily trail meals must be budgeted separately.",
      "Intrepid Travel carries verified Certified B Corporation status emphasizing audited social and environmental governance.",
      "Both brands price above direct Kathmandu operators due to international marketing, multi-currency booking overhead, and overseas consumer support.",
      "Neither offers custom-dated private teahouse itineraries on standard small-group departures.",
    ],
    chooseAIf: [
      "You prefer G Adventures' departure calendar and social small-group travel style — and budget separately for daily trail meals.",
      "You want an international booking contract in your home currency with established global customer service.",
      "You plan to compare specific gear and support inclusions against your exact departure itinerary.",
    ],
    chooseBIf: [
      "Certified B Corporation accountability is a high priority when choosing a global trekking brand.",
      "You want to compare meal-inclusive pricing upfront across multi-day Nepal itineraries.",
      "You prioritize structured small-group departures backed by a global responsible-travel brand.",
    ],
    faqs: [
      {
        question: "Why does G Adventures' estimated all-in EBC cost jump sharply above its headline price?",
        answer:
          "Because G Adventures excludes most daily trail meals from its base Everest Base Camp rate, our 2027 standard cost formula adds daily trail meal allowances alongside trail extras and customary tips to reflect real all-in trip spend.",
      },
      {
        question: "Are G Adventures and Intrepid Travel direct Nepal trekking agencies?",
        answer:
          "No. Both are international tour brands that coordinate on-the-ground execution in Nepal through local licensed partner agencies.",
      },
    ],
    updatedAt: "2026-12-25",
  },
  {
    slug: "g-adventures-vs-nepal-hiking-team",
    slugA: "g-adventures",
    slugB: "nepal-hiking-team",
    title: "G Adventures vs. Nepal Hiking Team",
    subtitle: "Direct local Nepal operator value vs. global small-group brand convenience on Everest Base Camp.",
    metaDescription:
      "Compare G Adventures vs. Nepal Hiking Team on Everest Base Camp: direct local vs. international reseller pricing, trail meals, bonding trade-offs, and inclusions.",
    verdictSummary:
      "This matchup captures the core choice every Nepal trekker faces: booking directly with a Kathmandu operator (Nepal Hiking Team) versus paying a global brand premium (G Adventures). Nepal Hiking Team bundles daily trail meals, domestic flights, and tiered local pricing, while G Adventures appeals to travelers who prefer booking a familiar global small-group brand.",
    keyDifferences: [
      "Supply-chain model: Nepal Hiking Team executes directly out of Kathmandu, whereas G Adventures sells internationally and relies on local ground operations.",
      "Meal bundling: Nepal Hiking Team includes daily trail meals in its standard EBC package; G Adventures excludes most trail meals on its base rate.",
      "True all-in cost: Estimated all-in EBC totals show substantial direct-local savings compared with the global brand once excluded meals are added.",
      "Group feel: G Adventures attracts international mixed-nationality group-joining travelers; Nepal Hiking Team covers both private custom and small-group tiers.",
    ],
    chooseAIf: [
      "You strongly prefer booking with a globally recognized international small-group brand.",
      "You are willing to budget separately for daily trail meals and accept international brand pricing overhead.",
      "Group camaraderie with mixed international travelers matters more than lowest total trip cost.",
    ],
    chooseBIf: [
      "You want direct local Kathmandu value with daily trail meals, flights, and guide/porter support already bundled.",
      "You want flexible private or tiered group-size pricing (1 to 15 trekkers).",
      "You prefer dealing directly with the local team executing your trek on the ground.",
    ],
    faqs: [
      {
        question: "How much can travelers save booking Nepal Hiking Team instead of G Adventures for EBC?",
        answer:
          "Compare the live Estimated all-in EBC cost row in the table below. Direct local operators typically avoid international reseller overhead and include trail meals upfront.",
      },
      {
        question: "Is booking directly with a Kathmandu agency safe?",
        answer:
          "Verify legal credentials (OCR CAMIS, active TAAN/NMA listings), written weather-delay clauses, and insurer-first evacuation procedures using our Credential Checker and Booking Checklist.",
      },
    ],
    updatedAt: "2026-12-25",
  },
  {
    slug: "3-sisters-adventure-trekking-vs-malla-sisters",
    slugA: "3-sisters-adventure-trekking",
    slugB: "malla-sisters",
    title: "3 Sisters Adventure Trekking vs. Malla Sisters",
    subtitle: "Comparing two TAAN-verified Pokhara women-led trekking pioneers side by side.",
    metaDescription:
      "3 Sisters Adventure Trekking vs. Malla Sisters: compare Nepal's pioneering Pokhara women-led operators on TAAN verification, female-guide model, and quote-only pricing.",
    verdictSummary:
      "Both 3 Sisters Adventure Trekking and Malla Sisters are Pokhara-based, women-led Nepal trekking specialists listed as TAAN verified in our public-records audit — making them standouts for solo women travelers and travelers prioritizing female-led trekking crews. Both operate on custom quote-only pricing, so compare written itinerary inclusions and guide availability directly.",
    keyDifferences: [
      "Both share Pokhara headquarters and women-led female-guide models ideal for Annapurna Base Camp, Annapurna Circuit, and regional treks.",
      "Both operate on custom quote-only pricing rather than fixed online EBC USD rate cards — use our Trek Cost Calculator to compare their emailed quotes side by side.",
      "3 Sisters Adventure Trekking carries longstanding international recognition for its Empowering Women of Nepal (EWN) guide-training heritage.",
      "Because peak-season demand for licensed female guides outstrips supply, confirm specific female-guide assignment in writing before paying any deposit.",
    ],
    chooseAIf: [
      "You value 3 Sisters' long-established EWN guide-training history and Pokhara Lakeside base.",
      "You are planning an Annapurna region trek with a women-led operator and requesting a tailored quote.",
      "You want to compare written inclusions against our standard 2027 cost calculator.",
    ],
    chooseBIf: [
      "You want a boutique, TAAN-verified Pokhara women-led alternative for Annapurna or private Nepal treks.",
      "You prefer comparing at least two independent women-led quotes for availability and itinerary pacing.",
      "You want written confirmation of female-guide assignment and single-supplement policies.",
    ],
    faqs: [
      {
        question: "Why don't 3 Sisters and Malla Sisters show fixed EBC prices in this table?",
        answer:
          "Both Pokhara women-led specialists publish custom quote-only pricing rather than fixed online USD EBC packages. We never invent placeholder prices — request written quotes and run them through our Trek Cost Calculator.",
      },
      {
        question: "Are both verified with TAAN?",
        answer:
          "Check each operator's registration row below and open their full profile for the exact public registry citation and verification date.",
      },
    ],
    updatedAt: "2026-12-25",
  },
  {
    slug: "himalayan-glacier-vs-thamserku-trekking",
    slugA: "himalayan-glacier",
    slugB: "thamserku-trekking",
    title: "Himalayan Glacier vs. Thamserku Trekking",
    subtitle: "High-comfort & luxury-lodge Nepal specialists compared on pricing transparency and lodge access.",
    metaDescription:
      "Compare Himalayan Glacier vs. Thamserku Trekking: published luxury/upgraded EBC pricing vs. custom quote-only Yeti Mountain Home lodge heritage.",
    verdictSummary:
      "For trekkers seeking higher comfort than standard teahouses, Himalayan Glacier and Thamserku Trekking represent two distinct models. Himalayan Glacier publishes upfront USD package rates (including luxury-lodge tiers) for instant cost comparison, while Thamserku Trekking operates on custom quote-only itineraries closely tied to the Yeti Mountain Home luxury lodge network.",
    keyDifferences: [
      "Pricing transparency: Himalayan Glacier publishes upfront USD pricing (easier instant benchmarking), whereas Thamserku Trekking uses custom quote-only pricing.",
      "Lodge heritage: Thamserku Trekking is closely associated with the Yeti Mountain Home network of high-comfort Khumbu and Annapurna lodges.",
      "Booking workflow: Request exact lodge property names village-by-village (e.g., Lukla, Monjo, Namche, Kongde) in writing from either operator before deposit.",
      "Confirm weather-delay hotel night caps and optional helicopter upgrades explicitly on luxury-tier quotes, where per-night costs are substantially higher.",
    ],
    chooseAIf: [
      "You want published upfront USD pricing to benchmark luxury and upgraded Everest Base Camp packages immediately.",
      "You prefer comparing estimated all-in EBC numbers directly inside our matrix without waiting for custom quotes.",
      "You are evaluating multiple high-comfort Kathmandu operators with long operating history.",
    ],
    chooseBIf: [
      "Access to the Yeti Mountain Home luxury lodge network is a top priority for your Khumbu or Annapurna trek.",
      "You want a bespoke, quote-tailored luxury itinerary rather than a standardized published departure.",
      "You plan to confirm exact attached-bathroom lodge tiers by village in writing.",
    ],
    faqs: [
      {
        question: "Does 'luxury lodge' mean attached bathrooms at Everest Base Camp itself?",
        answer:
          "No. True luxury lodges (such as Yeti Mountain Home or Everest Summit Lodges) operate at lower/mid-altitude Khumbu villages like Lukla, Monjo, and Namche — above roughly 4,000m (Dingboche, Lobuche, Gorakshep), accommodations remain simpler high-altitude teahouses.",
      },
      {
        question: "Why is Thamserku Trekking marked quote-only?",
        answer:
          "Because luxury lodge configurations, helicopter legs, and seasonal room availability vary significantly per request, Thamserku quotes custom itineraries rather than a single flat published EBC rate.",
      },
    ],
    updatedAt: "2026-12-25",
  },
];

export function getMatchupBySlug(slug: string): EditorialMatchup | undefined {
  return CURATED_MATCHUPS.find((m) => m.slug === slug);
}
