import Link from "next/link";

export function PrototypeBanner() {
  return (
    <div
      className="bg-stone-100 text-slate-700 border-b border-stone-200 text-xs py-2 px-4 text-center"
      role="status"
    >
      <div className="tcn-container">
        Checked 25 December 2026 from public sources. Spot a mistake?{" "}
        <Link href="/editorial/corrections/" className="underline hover:text-slateBrand">
          Tell us
        </Link>
      </div>
    </div>
  );
}
