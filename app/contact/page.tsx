import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import { PageHero } from "@/components/Section";
import { Phone, Mail, Pin, Clock, WhatsApp } from "@/components/Icons";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Contact Us", description: "Contact Seamless Realtors by phone, WhatsApp or email, or send us a message online.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const socials = [["Facebook", s.facebook], ["Instagram", s.instagram], ["TikTok", s.tiktok], ["YouTube", s.youtube], ["LinkedIn", s.linkedin]].filter(([, u]) => u);
  const rows: [React.ReactNode, string, string, string?][] = [
    [<Phone key="p" className="h-5 w-5" />, "Telephone", s.phone, `tel:${s.phone.replace(/\s/g, "")}`],
    [<WhatsApp key="w" className="h-5 w-5" />, "WhatsApp", s.phone, `https://wa.me/${s.whatsapp}`],
    [<Mail key="m" className="h-5 w-5" />, "Email", s.email, `mailto:${s.email}`],
    [<Pin key="a" className="h-5 w-5" />, "Office", s.address],
    [<Clock key="h" className="h-5 w-5" />, "Business hours", s.hours],
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's Talk Property." text="Buying, selling, renting or managing a property? We would love to hear from you." />
      <section className="py-24"><div className="wrap grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
            {rows.map(([icon, label, value, href]) => (
              <li key={label} className="flex gap-5 py-5">
                <span className="text-gold-600">{icon}</span>
                <div><p className="label !mb-1">{label}</p>
                  {href ? <a href={href} className="text-lg text-navy hover:text-gold-600" target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{value}</a> : <p className="text-lg text-navy">{value}</p>}</div>
              </li>
            ))}
          </ul>
          {socials.length > 0 && <div className="mt-6 flex flex-wrap gap-4">{socials.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold uppercase tracking-[0.16em] text-navy hover:text-gold-600">{n}</a>)}</div>}
          <div className="mt-8 aspect-[4/3] overflow-hidden bg-neutral-200">
            <iframe title="Map of Bloemhof" src="https://maps.google.com/maps?q=Bloemhof%2C%20North%20West%2C%20South%20Africa&z=13&output=embed" className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
        <div className="bg-ivory p-8 sm:p-12">
          <p className="eyebrow">Send a message</p>
          <h2 className="mt-3 text-4xl">How Can We Help?</h2>
          <div className="mt-8"><LeadForm kind="contact" submitLabel="Send Message" success="Thank you. Your message has been sent and we will respond shortly."
            fields={[{ name: "name", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true }, { name: "phone", label: "Phone", type: "tel" },
              { name: "subject", label: "I'm interested in", type: "select", options: ["Buying", "Selling", "Renting", "Property management", "Valuation", "Other"] },
              { name: "message", label: "Message", type: "textarea", required: true }]} /></div>
        </div>
      </div></section>
    </>
  );
}
