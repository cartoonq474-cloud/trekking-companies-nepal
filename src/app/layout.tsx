import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CompareProvider } from "@/components/CompareContext";
import { PrototypeBanner } from "@/components/PrototypeBanner";
import { GlobalHeader } from "@/components/GlobalHeader";
import { GlobalFooter } from "@/components/GlobalFooter";
import { CompareTray } from "@/components/CompareTray";
import { loadDataset } from "@/lib/data/repository";
import { buildGlobalSearchItems } from "@/lib/data/mappers";
import { buildGlobalOrgGraph } from "@/lib/schema/jsonLd";
import { getSiteUrl } from "@/lib/utils";

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "600 700",
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 600",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Trekking Companies Nepal — Compare Nepal Trekking Operators",
    template: "%s | Trekking Companies Nepal",
  },
  description:
    "Nepal's independent trekking company comparison, verification, and industry research platform. Compare estimated all-in costs, official registrations, and safety disclosures.",
  openGraph: {
    type: "website",
    siteName: "Trekking Companies Nepal",
    locale: "en_US",
    title: "Trekking Companies Nepal — Compare Nepal Trekking Operators",
    description:
      "Compare local Nepali operators and international brands using 14-point estimated all-in costs and public-record registry checks.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trekking Companies Nepal — Compare Nepal Trekking Operators",
    description:
      "Independent trekking company comparison, verification, and industry research for Nepal.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const dataset = loadDataset();
  const searchItems = buildGlobalSearchItems(dataset.companies);
  const footerStats = {
    companies: dataset.companies.length,
    packages: dataset.companies.reduce((sum, c) => sum + c.packages.length, 0),
    routes: dataset.routes.length,
  };
  const globalJsonLd = buildGlobalOrgGraph();

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <CompareProvider>
          <PrototypeBanner />
          <GlobalHeader searchItems={searchItems} />
          <main className="flex-1">{children}</main>
          <GlobalFooter stats={footerStats} />
          <CompareTray />
        </CompareProvider>
      </body>
    </html>
  );
}
