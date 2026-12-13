import Link from "next/link";
import SafeImage from "@/components/SafeImage";
import SearchBar from "@/components/SearchBar";
import PropertyCard from "@/components/PropertyCard";
import Reveal from "@/components/Reveal";
import { SectionHead } from "@/components/Section";
import { User, Shield, Chat, Spark } from "@/components/Icons";
import { getFeatured, getSettings, getTestimonials } from "@/lib/data";
import { SELL_IMAGE } from "@/lib/demo";

const CATS = [
  { label: "Residential", href: "/properties?type=residential", img: "photo-1570129477492-45c003edd2be" },
  { label: "Houses", href: "/properties?type=house", img: "photo-1564013799919-ab600027ffc6" },
  { label: "Apartments", href: "/properties?type=apartment", img: "photo-1502672260266-1c1ef2d93688" },
  { label: "Townhouses", href: "/properties?type=townhouse", img: "photo-1512917774080-9991f1c4c750" },
  { label: "Commercial", href: "/properties?type=commercial", img: "photo-1486406146926-c627a92ad1ab" },
  { label: "Vacant Land", href: "/properties?type=vacant-land", img: "photo-1500382017468-9049fed747ef" },
  { label: "Rentals", href: "/rent", img: "photo-1522708323590-d24dbb6b0267" },
];
const img = (id: string, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

const PILLARS = [
  { icon: User, t: "Personalised Service", d: "Every client receives dedicated attention and guidance throughout their property journey." },
  { icon: Shield, t: "Professional Expertise", d: "Make informed property decisions with professional assistance at every step." },
  { icon: Chat, t: "Transparent Communication", d: "Clear communication and support from the initial enquiry to the final transaction." },
  { icon: Spark, t: "A Seamless Experience", d: "A customer-focused approach to buying, selling and renting property." },
];

export default async function Home() {
  const [s, featured, testimonials] = await Promise.all([getSettings(), getFeatured(6), getTestimonials()]);
  const placeholderBio = s.bioIsPlaceholder === "true";
  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-navy">
        <SafeImage src={s.heroImage} alt="Contemporary South African home at dusk" eager className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/25" />
        <div className="wrap relative pb-10 pt-40">
          <p className="eyebrow !text-gold">Seamless Realtors · By Hamilton Saba</p>
          <h1 className="mt-6 max-w-4xl text-[46px] leading-[1.02] !text-white sm:text-[76px] lg:text-[88px]">{s.heroHeadline}</h1>
          <p className="mt-7 max-w-xl text-[17px] leading-relaxed text-white/80 sm:text-lg">{s.heroText}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/properties" className="btn-gold">Explore Properties</Link>
            <Link href="/sell" className="btn-ghost-light">Sell Your Property</Link>
          </div>
          <div className="mt-14"><SearchBar /></div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-ivory py-24">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHead eyebrow="Featured properties" title="Exceptional Properties. Endless Possibilities." />
            <Link href="/properties" className="btn-outline self-start md:self-auto">View All Properties</Link>
          </div>
          {featured.length ? (
            <div className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 120} className="w-[86%] shrink-0 snap-start md:w-auto"><PropertyCard p={p} /></Reveal>
              ))}
            </div>
          ) : <p className="mt-10 text-muted">New listings are coming soon.</p>}
        </div>
      </section>

      {/* Why */}
      <section className="py-24">
        <div className="wrap grid gap-16 lg:grid-cols-[1fr_1.4fr]">
          <SectionHead eyebrow="Why Seamless Realtors" title="Real Estate, Made Seamless." text="Buying, selling or renting property is one of life's biggest decisions. We make the process clear, personal and efficient from first conversation to final handover." />
          <div className="grid gap-px bg-neutral-200 sm:grid-cols-2">
            {PILLARS.map(({ icon: I, t, d }, i) => (
              <Reveal key={t} delay={i * 100} className="bg-white p-9">
                <I className="h-8 w-8 text-gold-600" />
                <h3 className="mt-6 text-[22px]">{t}</h3>
                <p className="mt-3 leading-relaxed text-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-navy py-24">
        <div className="wrap">
          <SectionHead light eyebrow="Browse by category" title="Every Kind of Property, One Trusted Agency." />
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {CATS.map((c, i) => (
              <Link key={c.label} href={c.href} className={`img-zoom group relative block overflow-hidden ${i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-[4/3]"}`}>
                <SafeImage src={img(c.img, i === 0 ? 1200 : 700)} alt={`${c.label} properties`} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5 sm:p-7">
                  <h3 className={`!text-white ${i === 0 ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{c.label}</h3>
                  <span className="mt-2 inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-gold transition group-hover:translate-x-1">Explore →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sell */}
      <section className="py-24">
        <div className="wrap grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="img-zoom relative aspect-[4/3] overflow-hidden">
            <SafeImage src={SELL_IMAGE} alt="Well-presented family home ready to sell" className="absolute inset-0 h-full w-full" />
          </Reveal>
          <div>
            <SectionHead eyebrow="For property owners" title="Thinking About Selling Your Property?" text="Let Seamless Realtors help you connect with the right buyers and navigate your property sale with confidence." />
            <ul className="mt-8 space-y-3 text-[15px] text-charcoal/80">
              {["A realistic, market-based valuation", "Professional photography and marketing", "Qualified buyers and transparent updates", "Support from offer through to transfer"].map((x) => (
                <li key={x} className="flex items-center gap-3"><span className="h-px w-6 bg-gold" />{x}</li>
              ))}
            </ul>
            <Link href="/sell" className="btn-primary mt-10">Request a Property Valuation</Link>
          </div>
        </div>
      </section>

      {/* Meet Hamilton */}
      <section className="bg-ivory py-24">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-navy">
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white/70">
              <svg width="88" height="88" viewBox="0 0 24 24" fill="none" stroke="#C5A46D" strokeWidth="1"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
              <p className="mt-4 text-xs uppercase tracking-[0.2em]">Portrait coming soon</p>
            </div>
            <div className="absolute -bottom-0 left-0 right-0 h-1 bg-gold" />
          </Reveal>
          <div>
            <SectionHead eyebrow="The person behind the brand" title="Meet Hamilton Saba" />
            <div className="prose-sr mt-6 text-[17px]">
              <p>{s.bio}</p>
              <p><strong className="text-navy">Philosophy:</strong> property should feel personal, honest and easy. Every client deserves straight answers, steady communication and someone in their corner until the keys change hands.</p>
              {placeholderBio && <p className="text-xs uppercase tracking-[0.14em] text-gold-600">Editable placeholder content: verified biography to be added</p>}
            </div>
            <Link href="/contact" className="btn-outline mt-8">Speak to Hamilton</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="wrap">
          <SectionHead center eyebrow="Client stories" title="What Our Clients Say" />
          {testimonials.length ? (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.id} className="border border-neutral-200 p-8">
                  <p className="font-serif text-4xl leading-none text-gold">“</p>
                  <blockquote className="mt-2 leading-relaxed text-charcoal/80">{t.body}</blockquote>
                  <figcaption className="mt-6 text-sm font-semibold text-navy">{t.name}{t.context && <span className="block font-normal text-muted">{t.context}</span>}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-10 max-w-2xl border border-dashed border-gold/60 p-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Placeholder</p>
              <p className="mt-3 text-muted">Verified client testimonials will appear here once approved. We never publish invented reviews.</p>
            </div>
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-navy py-24 text-center">
        <div className="absolute left-1/2 top-0 h-px w-40 -translate-x-1/2 bg-gold" />
        <div className="wrap">
          <SectionHead center light eyebrow="Let's begin" title="Your Next Property Journey Starts Here." text="Whether you're buying, selling, or renting, let us help you take the next step." />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/properties" className="btn-gold">Browse Properties</Link>
            <Link href="/contact" className="btn-ghost-light">Contact Our Team</Link>
          </div>
        </div>
      </section>
    </>
  );
}
