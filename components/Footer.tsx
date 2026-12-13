import Link from "next/link";
import Logo from "./Logo";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ s }: { s: SiteSettings }) {
  const socials = [["Facebook", s.facebook], ["Instagram", s.instagram], ["TikTok", s.tiktok], ["YouTube", s.youtube], ["LinkedIn", s.linkedin]].filter(([, u]) => u);
  return (
    <footer className="bg-navy text-white/75">
      <div className="wrap grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Seamless Realtors by Hamilton Saba. Personalised, transparent property services for buyers, sellers, landlords and tenants.</p>
          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-gold">Registered with the PPRA</p>
        </div>
        <div>
          <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/", "Home"], ["/properties", "Properties"], ["/buy", "Buy"], ["/rent", "Rent"], ["/sell", "Sell Your Property"], ["/about", "About Us"], ["/contact", "Contact"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Property Categories</h3>
          <ul className="space-y-2.5 text-sm">
            {[["house", "Houses"], ["apartment", "Apartments"], ["townhouse", "Townhouses"], ["commercial", "Commercial Properties"], ["vacant-land", "Vacant Land"], ["farm", "Farms"]].map(([sl, l]) => (
              <li key={sl}><Link href={`/properties?type=${sl}`} className="hover:text-white">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Contact</h3>
          <ul className="space-y-2.5 text-sm">
            <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="hover:text-white">Tel: {s.phone}</a></li>
            <li><a href={`https://wa.me/${s.whatsapp}`} className="hover:text-white" target="_blank" rel="noopener noreferrer">WhatsApp: {s.phone}</a></li>
            <li><a href={`mailto:${s.email}`} className="break-all hover:text-white">{s.email}</a></li>
            <li>{s.address}</li>
            {socials.length > 0 && (
              <li className="flex flex-wrap gap-3 pt-2">
                {socials.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="text-xs uppercase tracking-wider hover:text-gold">{n}</a>)}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-3 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Seamless Realtors. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms and Conditions</Link>
            <span>Website by RegC Digital</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
