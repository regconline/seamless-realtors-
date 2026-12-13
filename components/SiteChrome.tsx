"use client";
import { usePathname } from "next/navigation";
import Header from "./Header";
import WhatsAppFloat from "./WhatsAppFloat";
import CookieNotice from "./CookieNotice";
import Footer from "./Footer";
import type { SiteSettings } from "@/lib/types";

// Public chrome (header, WhatsApp, cookie notice). The admin area renders its own layout.
export default function SiteChrome({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <>{children}</>;
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-white focus:p-3">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer s={settings} />
      <WhatsAppFloat number={settings.whatsapp} />
      <CookieNotice />
    </>
  );
}
