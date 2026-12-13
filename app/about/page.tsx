import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, SectionHead } from "@/components/Section";
import Reveal from "@/components/Reveal";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "About Us: Seamless Realtors by Hamilton Saba", description: "Who we are, how we work and why clients choose Seamless Realtors for buying, selling and renting property.", alternates: { canonical: "/about" } };

const VALUES: [string, string][] = [["Integrity", "Honest advice, even when it is not what you hoped to hear."], ["Care", "Your property journey is personal, and we treat it that way."], ["Clarity", "Plain language, clear costs and regular updates."], ["Diligence", "Thorough work at every step, from valuation to transfer."]];

export default async function AboutPage() {
  const s = await getSettings();
  const ph = s.bioIsPlaceholder === "true";
  return (
    <>
      <PageHero eyebrow="About us" title="A More Personal Way to Do Property." image="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=70" />
      <section className="py-24"><div className="wrap grid gap-14 lg:grid-cols-2">
        <SectionHead eyebrow="Our story" title="Who We Are" />
        <Reveal className="prose-sr text-[17px]">
          <p>{s.aboutStory}</p>
          <p>We help clients buy, sell and rent residential, commercial, farm and land property, and we manage rental properties for landlords. We are registered with the Property Practitioners Regulatory Authority (PPRA).</p>
        </Reveal>
      </div></section>
      <section className="bg-ivory py-24"><div className="wrap grid gap-px bg-neutral-200 md:grid-cols-2">
        <div className="bg-ivory p-10"><p className="eyebrow">Our mission</p><p className="mt-4 font-serif text-2xl leading-snug text-navy">To make every property transaction clear, personal and seamless, so clients feel informed and supported from first enquiry to final handover.</p></div>
        <div className="bg-ivory p-10"><p className="eyebrow">Our vision</p><p className="mt-4 font-serif text-2xl leading-snug text-navy">To be the most trusted name in property for the communities we serve.</p></div>
      </div></section>
      <section className="py-24"><div className="wrap">
        <SectionHead eyebrow="Our values" title="What Guides Our Work" />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{VALUES.map(([t, d]) => <div key={t} className="border-t border-gold pt-6"><h3 className="text-2xl">{t}</h3><p className="mt-3 text-muted">{d}</p></div>)}</div>
      </div></section>
      <section className="bg-navy py-24 text-white"><div className="wrap grid gap-14 lg:grid-cols-2">
        <div>
          <SectionHead light eyebrow="Meet the founder" title="Meet Hamilton Saba" />
          <p className="mt-6 text-[17px] leading-relaxed text-white/75">{s.bio}</p>
          {ph && <p className="mt-4 text-xs uppercase tracking-[0.14em] text-gold">Editable placeholder content: verified biography to be added</p>}
        </div>
        <div>
          <h3 className="text-2xl !text-white">Our approach to real estate</h3>
          <ul className="mt-6 space-y-4 text-white/75">
            {["Listen first, so we understand what matters to you.", "Price honestly, using real market evidence.", "Market properly, with quality photos and wide exposure.", "Communicate often, so you are never left wondering.", "Stay with you until transfer and beyond."].map((x) => <li key={x} className="flex gap-3"><span className="mt-2.5 h-px w-5 shrink-0 bg-gold" />{x}</li>)}
          </ul>
        </div>
      </div></section>
      <section className="py-24"><div className="wrap text-center">
        <SectionHead center eyebrow="Why choose us" title="Why Choose Seamless Realtors" text="Personal attention, transparent communication and a full range of services: buying, selling, renting, property management and valuations." />
        <div className="mt-10 flex flex-wrap justify-center gap-3"><Link href="/properties" className="btn-primary">Browse Properties</Link><Link href="/contact" className="btn-outline">Contact Us</Link></div>
      </div></section>
    </>
  );
}
