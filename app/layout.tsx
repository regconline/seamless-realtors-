import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import SiteChrome from "@/components/SiteChrome";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.metaTitle, template: "%s | Seamless Realtors" },
    description: s.metaDescription,
    openGraph: { type: "website", siteName: "Seamless Realtors", title: s.metaTitle, description: s.metaDescription, images: [{ url: s.heroImage }], locale: "en_ZA" },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const org = {
    "@context": "https://schema.org", "@type": "RealEstateAgent", name: "Seamless Realtors by Hamilton Saba",
    url: SITE_URL, telephone: s.phone, email: s.email, image: s.heroImage,
    address: { "@type": "PostalAddress", addressLocality: "Bloemhof", addressRegion: "North West", addressCountry: "ZA" },
    areaServed: "North West, South Africa",
  };
  return (
    <html lang="en-ZA">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <SiteChrome settings={s}>{children}</SiteChrome>
      </body>
    </html>
  );
}
