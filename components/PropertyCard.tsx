import Link from "next/link";
import SafeImage from "./SafeImage";
import { Bed, Bath, Car, Area, Pin } from "./Icons";
import { priceLabel, statusLabel } from "@/lib/format";
import type { PropertyView } from "@/lib/types";

export function Facts({ p, className = "" }: { p: PropertyView; className?: string }) {
  const items: [React.ReactNode, string][] = [];
  if (p.bedrooms) items.push([<Bed key="b" />, `${p.bedrooms} Bed`]);
  if (p.bathrooms) items.push([<Bath key="ba" />, `${p.bathrooms} Bath`]);
  if (p.garages + p.parking) items.push([<Car key="c" />, `${p.garages + p.parking} Parking`]);
  if (p.floorSize) items.push([<Area key="a" />, `${p.floorSize} m²`]);
  else if (p.landSize) items.push([<Area key="l" />, `${p.landSize.toLocaleString("en-ZA")} ${p.landSizeUnit}`]);
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted ${className}`}>
      {items.map(([i, t]) => <li key={t} className="flex items-center gap-1.5">{i}{t}</li>)}
    </ul>
  );
}

export default function PropertyCard({ p, layout = "grid" }: { p: PropertyView; layout?: "grid" | "list" }) {
  const list = layout === "list";
  return (
    <article className={`group card-lift bg-white ${list ? "grid sm:grid-cols-[320px_1fr]" : ""}`}>
      <Link href={`/properties/${p.slug}`} className={`img-zoom relative block overflow-hidden ${list ? "aspect-[4/3] sm:aspect-auto sm:h-full" : "aspect-[4/3]"}`}>
        <SafeImage src={p.images[0]?.url} alt={p.images[0]?.alt || p.title} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <span className="absolute left-4 top-4 bg-white/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-navy">
          {p.listingType === "RENT" ? "To Rent" : "For Sale"}
        </span>
        {p.status !== "AVAILABLE" && (
          <span className="absolute right-4 top-4 bg-gold px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-navy">{statusLabel[p.status]}</span>
        )}
        {p.isDemo && <span className="absolute bottom-3 left-4 text-[10px] font-medium uppercase tracking-[0.14em] text-white/90">Demonstration listing</span>}
      </Link>
      <div className="flex flex-col p-6">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted">
          <span>{p.category.name}</span><span>Ref {p.reference}</span>
        </div>
        <h3 className="mt-3 text-[22px] leading-snug">
          <Link href={`/properties/${p.slug}`} className="hover:text-gold-600">{p.title}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Pin />{p.suburb}, {p.city}</p>
        <p className="mt-4 font-serif text-[26px] text-navy">{priceLabel(p.price, p.listingType)}</p>
        <Facts p={p} className="mt-4 border-t border-neutral-100 pt-4" />
        <Link href={`/properties/${p.slug}`} className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-navy hover:text-gold-600">
          View Property <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}
