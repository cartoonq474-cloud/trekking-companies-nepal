import Link from "next/link";
import { Compass, Calculator, ShieldCheck, BookOpen, Scale } from "lucide-react";

export default function NotFound() {
  return (
    <div className="tcn-container py-20 max-w-2xl text-center space-y-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slateBrand text-white font-heading font-bold text-xl mx-auto">
        404
      </div>
      <div className="space-y-2">
        <h1 className="font-heading font-bold text-3xl text-slateBrand">
          Trail Marker Not Found
        </h1>
        <p className="text-sm sm:text-base text-inkSecondary leading-relaxed">
          That page doesn&rsquo;t exist or has moved. Jump back to one of our core trekking company
          discovery, verification, or comparison tools below.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
        {[
          { label: "Company Directory", desc: "Browse 106 audited operators", href: "/companies/", Icon: Compass },
          { label: "Comparison Engine", desc: "Side-by-side matrix", href: "/compare/", Icon: Scale },
          { label: "Credential Checker", desc: "Verify TAAN, ATOL & B-Corp", href: "/verify/", Icon: ShieldCheck },
          { label: "Trek Cost Calculator", desc: "X-ray any quoted price", href: "/tools/cost-calculator/", Icon: Calculator },
        ].map(({ label, desc, href, Icon }) => (
          <Link
            key={href}
            href={href}
            className="bg-white border border-subtleBorder hover:border-tealBrand rounded-xl p-4 shadow-card hover:shadow-cardHover transition-all flex items-center gap-3"
          >
            <Icon className="w-5 h-5 text-tealBrand shrink-0" />
            <div>
              <div className="font-heading font-bold text-sm text-slateBrand">{label}</div>
              <div className="text-xs text-inkMuted">{desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4 pt-2 text-sm font-semibold">
        <Link href="/" className="text-tealBrand hover:underline">
          ← Back to Homepage
        </Link>
        <Link href="/guides/" className="text-slateBrand hover:underline inline-flex items-center gap-1">
          <BookOpen className="w-4 h-4" />
          Agency-Vetting Guides
        </Link>
      </div>
    </div>
  );
}
