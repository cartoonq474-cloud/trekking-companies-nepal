import Link from "next/link";

export function GlobalFooter() {
  return (
    <footer className="bg-[#0C1E2E] text-slate-200 mt-0 border-t border-white/10 pb-20 md:pb-10">
      <div className="tcn-container py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-7 h-7 rounded-md bg-white text-[#0C1E2E] font-heading font-bold text-xs flex items-center justify-center">
              TCN
            </span>
            <span className="font-heading font-bold text-white text-sm">
              Trekking Companies Nepal
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            An independent Nepal-based comparison, verification, and industry research platform. Not
            a tour operator or paid listing directory.
          </p>
          <p className="text-xs font-medium text-teal-200 mt-3">
            Discover · Research · Compare · Choose
          </p>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-xs text-white mb-3">
            Explore &amp; Tools
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link href="/companies/" className="hover:text-white transition-colors">All Trekking Companies</Link></li>
            <li><Link href="/compare/" className="hover:text-white transition-colors">Comparison Engine</Link></li>
            <li><Link href="/tools/cost-calculator/" className="hover:text-white transition-colors">Trek Cost Calculator</Link></li>
            <li><Link href="/tools/company-finder/" className="hover:text-white transition-colors">Company Finder</Link></li>
            <li><Link href="/tools/booking-checklist/" className="hover:text-white transition-colors">Booking Checklist</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-xs text-white mb-3">
            Research &amp; Guides
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link href="/research/" className="hover:text-white transition-colors">Research Center</Link></li>
            <li><Link href="/research/everest-base-camp-price-index/" className="hover:text-white transition-colors">EBC True-Cost Price Index</Link></li>
            <li><Link href="/guides/" className="hover:text-white transition-colors">Agency-Vetting Guides</Link></li>
            <li><Link href="/blog/" className="hover:text-white transition-colors">Industry Blog</Link></li>
            <li><Link href="/verify/" className="hover:text-white transition-colors">Credential Checker</Link></li>
            <li><Link href="/verify/how-to-verify/" className="hover:text-white transition-colors">Verify a Nepal Agency</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold text-xs text-white mb-3">
            Trust &amp; Governance
          </h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li><Link href="/methodology/" className="hover:text-white transition-colors">Methodology &amp; Evaluation</Link></li>
            <li><Link href="/editorial/independence/" className="hover:text-white transition-colors">Editorial Independence Charter</Link></li>
            <li><Link href="/editorial/corrections/" className="hover:text-white transition-colors">Corrections &amp; Right of Reply</Link></li>
            <li><Link href="/reviews/" className="hover:text-white transition-colors">Traveler Reviews</Link></li>
            <li><Link href="/write-review/" className="hover:text-white transition-colors">Write a Review</Link></li>
            <li><Link href="/add-company/" className="hover:text-white transition-colors">Add Your Company</Link></li>
            <li><Link href="/editorial/privacy-terms/" className="hover:text-white transition-colors">Data Sourcing &amp; Privacy</Link></li>
            <li><Link href="/about/" className="hover:text-white transition-colors">About TCN</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="tcn-container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© 2026–2027 Trekking Companies Nepal. Independent information platform.</span>
          <span>2027 standard cost estimates · No paid rankings</span>
        </div>
      </div>
    </footer>
  );
}
