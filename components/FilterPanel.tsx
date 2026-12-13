import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import type { Filters } from "@/lib/types";

const prices = [250000, 500000, 750000, 1000000, 1500000, 2000000, 3000000, 5000000];
const rents = [3000, 5000, 7500, 10000, 15000, 20000];

export default function FilterPanel({ f, view, basePath = "/properties", lockListing }: { f: Filters; view: string; basePath?: string; lockListing?: "SALE" | "RENT" }) {
  const d = (v?: string | number) => (v === undefined ? "" : String(v));
  const listing = lockListing || f.listing;
  const range = listing === "RENT" ? rents : prices;
  return (
    <form action={basePath} method="get" className="space-y-5 bg-white p-6 lg:sticky lg:top-24">
      <input type="hidden" name="view" value={view} />
      {lockListing && <input type="hidden" name="listing" value={lockListing} />}
      <div><label className="label" htmlFor="q">Suburb, city or province</label><input id="q" name="q" defaultValue={d(f.q)} className="field" placeholder="e.g. Bloemhof" /></div>
      <div><label className="label" htmlFor="type">Property type</label>
        <select id="type" name="type" defaultValue={d(f.type)} className="field"><option value="">Any type</option><option value="residential">Residential</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
      {!lockListing && (
        <div><label className="label" htmlFor="listing">Buy or rent</label>
          <select id="listing" name="listing" defaultValue={d(f.listing)} className="field"><option value="">Buy or rent</option><option value="SALE">Buy</option><option value="RENT">Rent</option></select></div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="min">Min price</label>
          <select id="min" name="min" defaultValue={d(f.min)} className="field"><option value="">Any</option>{range.map((p) => <option key={p} value={p}>R{p.toLocaleString("en-ZA")}</option>)}</select></div>
        <div><label className="label" htmlFor="max">Max price</label>
          <select id="max" name="max" defaultValue={d(f.max)} className="field"><option value="">Any</option>{range.map((p) => <option key={p} value={p}>R{p.toLocaleString("en-ZA")}</option>)}</select></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {([["beds", "Beds"], ["baths", "Baths"], ["parking", "Parking"]] as const).map(([k, l]) => (
          <div key={k}><label className="label" htmlFor={k}>{l}</label>
            <select id={k} name={k} defaultValue={d(f[k])} className="field !px-2"><option value="">Any</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}</select></div>
        ))}
      </div>
      <div><label className="label" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={d(f.status)} className="field"><option value="">Any status</option><option value="AVAILABLE">Available</option><option value="UNDER_OFFER">Under offer</option><option value="SOLD">Sold</option><option value="RENTED">Rented</option></select></div>
      <div><label className="label" htmlFor="sort">Sort by</label>
        <select id="sort" name="sort" defaultValue={d(f.sort)} className="field"><option value="">Newest</option><option value="price_asc">Lowest price</option><option value="price_desc">Highest price</option></select></div>
      <button className="btn-primary w-full" type="submit">Apply Filters</button>
      <Link href={lockListing ? basePath : `${basePath}?view=${view}`} className="block text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted hover:text-navy">Clear filters</Link>
    </form>
  );
}
