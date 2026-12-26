import type { Metadata } from "next";
import Link from "next/link";
import { AdminModerationClient } from "@/components/AdminModerationClient";
import { isAdminAuthConfigured, isAdminRequestAuthenticated } from "@/lib/security/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quality-Rater Moderation Portal",
  robots: { index: false, follow: false },
};

export default async function AdminModerationPage() {
  const authenticated = await isAdminRequestAuthenticated();
  const authConfigured = isAdminAuthConfigured();

  return (
    <div className="bg-[#FAF8F5] min-h-[70vh]">
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-6xl py-7 space-y-2">
          <div className="text-xs text-teal-200 font-semibold">Internal · Not indexed</div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-white">
              Quality-rater moderation portal
            </h1>
            <Link href="/" className="text-xs text-slate-200 hover:text-white hover:underline">
              ← Back to public site
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-slate-300">
            Review pending traveler reviews, company listing submissions, and correction requests.
            Nothing publishes until approved here.
          </p>
        </div>
      </header>

      <div className="tcn-container max-w-6xl py-8">
        <AdminModerationClient
          initialAuthenticated={authenticated}
          authConfigured={authConfigured}
        />
      </div>
    </div>
  );
}
