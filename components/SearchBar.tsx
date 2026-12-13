import { CATEGORIES } from "@/lib/categories";

const prices = [250000, 500000, 750000, 1000000, 1500000, 2000000, 3000000, 5000000];

export default function SearchBar({ compact = false, defaults = {} }: { compact?: boolean; defaults?: Record<string, string | number | undefined> }) {
  const d = (k: string) => (defaults[k] !== undefined ? String(defaults[k]) : "");
  return (
    <form action="/properties" method="get" className={`grid gap-px bg-neutral-200 shadow-[0_30px_60px_-30px_rgba(20,43,59,0.5)] ${compact ? "md:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_0.8fr_auto]"}`} role="search">
      <label className="bg-white px-5 py-3"><span className="label">Location</span>
        <input name="q" defaultValue={d("q")} placeholder="Suburb, city or province" className="w-full bg-transparent text-[15px] outline-none placeholder:text-neutral-400" /></label>
      <label className="bg-white px-5 py-3"><span className="label">Property type</span>
        <select name="type" defaultValue={d("type")} className="w-full bg-transparent text-[15px] outline-none">
          <option value="">Any type</option><option value="residential">Residential</option>
          {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select></label>
      <label className="bg-white px-5 py-3"><span className="label">Buy or rent</span>
        <select name="listing" defaultValue={d("listing")} className="w-full bg-transparent text-[15px] outline-none">
          <option value="">Buy or rent</option><option value="SALE">Buy</option><option value="RENT">Rent</option>
        </select></label>
      {!compact && <>
        <label className="hidden bg-white px-5 py-3 sm:block"><span className="label">Min price</span>
          <select name="min" defaultValue={d("min")} className="w-full bg-transparent text-[15px] outline-none">
            <option value="">No min</option>{prices.map((p) => <option key={p} value={p}>R {p.toLocaleString("en-ZA")}</option>)}
          </select></label>
        <label className="hidden bg-white px-5 py-3 sm:block"><span className="label">Max price</span>
          <select name="max" defaultValue={d("max")} className="w-full bg-transparent text-[15px] outline-none">
            <option value="">No max</option>{prices.map((p) => <option key={p} value={p}>R {p.toLocaleString("en-ZA")}</option>)}
          </select></label>
        <label className="hidden bg-white px-5 py-3 sm:block"><span className="label">Bedrooms</span>
          <select name="beds" defaultValue={d("beds")} className="w-full bg-transparent text-[15px] outline-none">
            <option value="">Any</option>{[1, 2, 3, 4, 5].map((b) => <option key={b} value={b}>{b}+</option>)}
          </select></label>
      </>}
      <button type="submit" className="btn-primary h-full min-h-[64px] px-8 sm:col-span-2 lg:col-span-1">Find My Property</button>
    </form>
  );
}
