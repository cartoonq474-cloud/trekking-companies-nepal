import Link from "next/link";
import { Download, MessageSquarePlus, PlusCircle } from "lucide-react";

export interface FooterStats {
  companies: number;
  packages: number;
  routes: number;
}

const DEFAULT_STATS: FooterStats = {
  companies: 106,
  packages: 131,
  routes: 7,
};

const EXPLORE_LINKS = [
  { label: "All Trekking Companies", href: "/companies/" },
  { label: "Comparison Engine", href: "/compare/" },
  { label: "Trek Cost Calculator", href: "/tools/cost-calculator/" },
  { label: "Company Finder", href: "/tools/company-finder/" },
  { label: "Booking Checklist", href: "/tools/booking-checklist/" },
  { label: "Traveler Reviews", href: "/reviews/" },
];

const TREK_LINKS = [
  { label: "Everest Base Camp", href: "/best/everest-base-camp/" },
  { label: "Annapurna Base Camp", href: "/best/annapurna-base-camp/" },
  { label: "Annapurna Circuit", href: "/best/annapurna-circuit/" },
  { label: "Manaslu Circuit", href: "/best/manaslu-circuit/" },
  { label: "Langtang Valley", href: "/best/langtang-valley/" },
  { label: "Upper Mustang", href: "/best/upper-mustang/" },
  { label: "Kanchenjunga", href: "/best/kanchenjunga/" },
];

const RESEARCH_LINKS = [
  { label: "Research Center", href: "/research/" },
  { label: "EBC Price Index", href: "/research/everest-base-camp-price-index/" },
  { label: "Transparency Report", href: "/research/nepal-trekking-transparency-report/" },
  { label: "Industry Blog", href: "/blog/" },
  { label: "Agency-Vetting Guides", href: "/guides/" },
  { label: "Credential Checker", href: "/verify/" },
];

const TRUST_LINKS = [
  { label: "Methodology & Labels", href: "/methodology/" },
  { label: "Independence Charter", href: "/editorial/independence/" },
  { label: "How to Verify", href: "/verify/how-to-verify/" },
  { label: "Corrections & Right of Reply", href: "/editorial/corrections/" },
  { label: "Data Sourcing & Privacy", href: "/editorial/privacy-terms/" },
  { label: "About TCN", href: "/about/" },
];

function FooterLinkColumn({
  heading,
  links,
}: {
  heading: string;
  links: Array<{ label: string; href: string }>;
}) {
  return (
    <div className="lg:col-span-2">
      <h3 className="font-heading font-semibold text-xs uppercase tracking-wider text-zinc-400 mb-3.5">
        {heading}
      </h3>
      <ul className="space-y-2.5 text-sm text-zinc-300">
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="hover:text-[#86EFAC] transition-colors">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GlobalFooter({ stats = DEFAULT_STATS }: { stats?: FooterStats }) {
  return (
    <footer className="bg-[#121314] text-zinc-200 mt-0 border-t border-white/10 pb-20 md:pb-8">
      <div className="tcn-container pt-10 sm:pt-12">
        {/* Tier 1: Community & participation CTA card */}
        <div className="bg-[#1A1C1E] border border-white/10 rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-[#E0181B]" aria-hidden="true" />
              Independent · Zero Paid Placements
            </span>
            <h2 className="font-heading font-bold text-xl sm:text-2xl text-white tracking-tight">
              Help keep Nepal trekking transparent
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Share a first-hand trek review, submit a missing agency for free, or report outdated
              pricing. Every submission is checked by a human before publishing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/write-review/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2FB463] hover:bg-[#27A157] text-[#121314] text-sm font-semibold transition-colors min-h-[42px] whitespace-nowrap"
            >
              <MessageSquarePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              Write a review
            </Link>
            <Link
              href="/add-company/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold transition-colors min-h-[42px] whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Add your company
            </Link>
          </div>
        </div>

        {/* Tier 2: Balanced 12-column brand + navigation grid */}
        <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
          {/* Brand & dataset proof column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <span className="w-8 h-8 rounded-lg bg-white text-[#121314] font-heading font-bold text-xs flex items-center justify-center tracking-tight shrink-0">
                TCN
              </span>
              <div className="leading-tight">
                <span className="block font-heading font-bold text-sm text-white group-hover:text-[#86EFAC] transition-colors">
                  Trekking Companies Nepal
                </span>
                <span className="block text-[11px] text-zinc-400">
                  Independent Comparison &amp; Verification
                </span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-zinc-300 max-w-sm">
              An independent Nepal-based comparison, verification, and industry research platform —
              not a tour operator or paid listing directory.
            </p>

            <div className="grid grid-cols-2 gap-2.5 max-w-xs pt-1">
              <div className="bg-[#1A1C1E] border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums">
                <span className="font-heading font-bold text-white">{stats.companies}</span>{" "}
                <span className="text-zinc-400">Operators</span>
              </div>
              <div className="bg-[#1A1C1E] border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums">
                <span className="font-heading font-bold text-white">{stats.packages}</span>{" "}
                <span className="text-zinc-400">Priced Treks</span>
              </div>
              <div className="bg-[#1A1C1E] border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums">
                <span className="font-heading font-bold text-white">{stats.routes}</span>{" "}
                <span className="text-zinc-400">Core Routes</span>
              </div>
              <div className="bg-[#1A1C1E] border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums">
                <span className="font-heading font-bold text-[#2FB463]">0</span>{" "}
                <span className="text-zinc-400">Paid Rankings</span>
              </div>
            </div>

            <p className="text-xs font-medium text-[#86EFAC] pt-1">
              Discover · Research · Compare · Choose
            </p>
          </div>

          <FooterLinkColumn heading="Explore & Tools" links={EXPLORE_LINKS} />
          <FooterLinkColumn heading="By Trek" links={TREK_LINKS} />
          <FooterLinkColumn heading="Research & Guides" links={RESEARCH_LINKS} />
          <FooterLinkColumn heading="Trust & Governance" links={TRUST_LINKS} />
        </div>

        {/* Tier 3: Open data & audit freshness strip */}
        <div className="border-t border-white/10 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1.5 text-zinc-300 font-medium">
              <Download className="w-3.5 h-3.5 text-[#2FB463]" aria-hidden="true" />
              Open Data (CC BY 4.0):
            </span>
            <a
              href="/datasets/tcn-operators-2027.csv"
              className="hover:text-[#86EFAC] underline decoration-white/20 underline-offset-4 transition-colors"
            >
              Operators CSV
            </a>
            <a
              href="/datasets/tcn-packages-2027.csv"
              className="hover:text-[#86EFAC] underline decoration-white/20 underline-offset-4 transition-colors"
            >
              Packages CSV
            </a>
            <a
              href="/llms.txt"
              className="hover:text-[#86EFAC] underline decoration-white/20 underline-offset-4 transition-colors"
            >
              llms.txt
            </a>
          </div>
          <span className="text-zinc-400">
            Public records checked 26 December 2026 · Zero affiliate commissions
          </span>
        </div>

        {/* Tier 4: Legal bottom row */}
        <div className="border-t border-white/10 pt-5 pb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-400">
          <span>© 2026–2027 Trekking Companies Nepal. Independent information platform.</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>2027 standard cost estimates</span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <Link
              href="/editorial/privacy-terms/"
              className="hover:text-[#86EFAC] underline decoration-white/20 underline-offset-4 transition-colors"
            >
              Logo &amp; trademark notice
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
