import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import LeadForm from "@/components/LeadForm";
import PropertyCard, { Facts } from "@/components/PropertyCard";
import { Pin, WhatsApp, Phone } from "@/components/Icons";
import { getProperty, getSettings, getSimilar } from "@/lib/data";
import { priceLabel, statusLabel, waLink } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProperty(params.slug);
  if (!p) return { title: "Property not found" };
  const title = p.seoTitle || `${p.title} ${p.listingType === "RENT" ? "to Rent" : "for Sale"} in ${p.suburb}, ${p.city}`;
  const description = p.seoDescription || `${p.category.name} ${p.listingType === "RENT" ? "to rent" : "for sale"} in ${p.suburb}, ${p.city}: ${priceLabel(p.price, p.listingType)}. ${p.bedrooms ? p.bedrooms + " bedrooms. " : ""}Ref ${p.reference}.`;
  return {
    title, description, alternates: { canonical: `/properties/${p.slug}` },
    openGraph: { title, description, images: p.images.slice(0, 1).map((i) => ({ url: i.url })), type: "website" },
    robots: p.isDemo ? { index: false, follow: true } : undefined,
  };
}

export default async function PropertyPage({ params }: { params: { slug: string } }) {
  const p = await getProperty(params.slug);
  if (!p) notFound();
  const [s, similar] = await Promise.all([getSettings(), getSimilar(p)]);
  const wa = waLink(s.whatsapp, `Good day, I am interested in ${p.title}, reference ${p.reference}. Please provide me with more information.`);
  const mapQuery = !p.hideAddress && p.address ? `${p.address}, ${p.city}` : p.latitude && p.longitude && !p.hideAddress ? `${p.latitude},${p.longitude}` : `${p.suburb}, ${p.city}, ${p.province}, South Africa`;
  const specs: [string, string | number | null][] = [
    ["Reference", p.reference], ["Property type", p.category.name], ["Listing", p.listingType === "RENT" ? "To rent" : "For sale"],
    ["Status", statusLabel[p.status]], ["Bedrooms", p.bedrooms || null], ["Bathrooms", p.bathrooms || null], ["Garages", p.garages || null],
    ["Parking bays", p.parking || null], ["Floor area", p.floorSize ? `${p.floorSize} m²` : null], ["Land size", p.landSize ? `${p.landSize.toLocaleString("en-ZA")} ${p.landSizeUnit}` : null],
  ];
  const ld = {
    "@context": "https://schema.org", "@type": "RealEstateListing", name: p.title, url: `${SITE_URL}/properties/${p.slug}`,
    description: p.description.slice(0, 300), image: p.images.map((i) => i.url), datePosted: p.createdAt,
    offers: { "@type": "Offer", price: p.price, priceCurrency: "ZAR", availability: p.status === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/SoldOut" },
    address: { "@type": "PostalAddress", addressLocality: p.city, addressRegion: p.province, addressCountry: "ZA" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="bg-ivory pb-16 pt-28">
        <div className="wrap">
          <nav className="mb-6 text-xs uppercase tracking-[0.14em] text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-navy">Home</Link> / <Link href="/properties" className="hover:text-navy">Properties</Link> / <span className="text-navy">{p.reference}</span>
          </nav>
          {p.isDemo && <p className="mb-5 border-l-2 border-gold bg-white px-4 py-3 text-sm text-muted">Demonstration listing: sample content for the website build. This property is not on the market.</p>}
          <Gallery images={p.images} title={p.title} />
          <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
            <div>
              <p className="eyebrow">{p.category.name} · {p.listingType === "RENT" ? "To Rent" : "For Sale"} · {statusLabel[p.status]}</p>
              <h1 className="mt-3 text-[36px] leading-tight sm:text-[48px]">{p.title}</h1>
              <p className="mt-3 flex items-center gap-2 text-muted"><Pin />{p.suburb}, {p.city}, {p.province}</p>
              <p className="mt-6 font-serif text-[38px] text-navy">{priceLabel(p.price, p.listingType)}</p>
              <Facts p={p} className="mt-6 border-y border-neutral-200 py-5 !text-[15px]" />
              <h2 className="mt-12 text-3xl">About this property</h2>
              <div className="prose-sr mt-5 text-[16.5px]">{p.description.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}</div>
              {p.amenities.length > 0 && (<>
                <h2 className="mt-12 text-3xl">Features and amenities</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">{p.amenities.map((a) => <li key={a} className="flex items-center gap-3 text-charcoal/80"><span className="h-1.5 w-1.5 bg-gold" />{a}</li>)}</ul>
              </>)}
              <h2 className="mt-12 text-3xl">Property details</h2>
              <dl className="mt-6 grid gap-px bg-neutral-200 sm:grid-cols-2">
                {specs.filter(([, v]) => v !== null).map(([k, v]) => (
                  <div key={k} className="flex justify-between bg-white px-5 py-4"><dt className="text-muted">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>
                ))}
              </dl>
              <h2 className="mt-12 text-3xl">Location</h2>
              <p className="mt-3 text-sm text-muted">{p.hideAddress ? "The exact address is shared on request to protect the owner's privacy. The map shows the general area." : p.address}</p>
              <div className="mt-5 aspect-[16/9] w-full overflow-hidden bg-neutral-200">
                <iframe title={`Map of ${p.suburb}, ${p.city}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${p.hideAddress ? 12 : 15}&output=embed`} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
            </div>
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="bg-white p-7 shadow-[0_20px_50px_-30px_rgba(20,43,59,0.45)]">
                <p className="eyebrow">Interested?</p>
                <h2 className="mt-2 text-2xl">Enquire about this property</h2>
                <div className="mt-5 grid gap-2">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn w-full bg-[#25D366] text-white hover:brightness-95"><WhatsApp className="h-5 w-5" />WhatsApp Us</a>
                  <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="btn-outline w-full"><Phone />Call {s.phone}</a>
                </div>
                <div className="mt-7 border-t border-neutral-100 pt-7">
                  <LeadForm kind="property" submitLabel="Enquire About This Property" success="Your enquiry has been sent. We will be in touch shortly."
                    hidden={{ propertyId: p.id, propertyRef: p.reference, propertyTitle: p.title }}
                    fields={[
                      { name: "name", label: "Full name", required: true, full: true },
                      { name: "email", label: "Email address", type: "email", required: true, full: true },
                      { name: "phone", label: "Contact number", type: "tel", full: true },
                      { name: "preferredContact", label: "Preferred contact", type: "select", options: ["Phone call", "WhatsApp", "Email"], full: true },
                      { name: "message", label: "Message", type: "textarea", required: true },
                    ]} />
                </div>
              </div>
              <div className="mt-6 bg-navy p-7 text-white">
                <h2 className="text-xl !text-white">Request a viewing</h2>
                <div className="mt-5">
                  <LeadForm dark kind="viewing" submitLabel="Request Viewing" success="Your viewing request has been received."
                    hidden={{ propertyId: p.id, propertyRef: p.reference, propertyTitle: p.title }}
                    fields={[
                      { name: "name", label: "Full name", required: true, full: true },
                      { name: "email", label: "Email", type: "email", required: true, full: true },
                      { name: "phone", label: "Phone", type: "tel", required: true, full: true },
                      { name: "preferredDate", label: "Preferred date", type: "date", full: true },
                    ]} />
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
      {similar.length > 0 && (
        <section className="py-20"><div className="wrap">
          <p className="eyebrow">You may also like</p><h2 className="mt-3 text-4xl">Similar Properties</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">{similar.map((x) => <PropertyCard key={x.id} p={x} />)}</div>
        </div></section>
      )}
      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp about this property" className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"><WhatsApp className="h-7 w-7" /></a>
    </>
  );
}
