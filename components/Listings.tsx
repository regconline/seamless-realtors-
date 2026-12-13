import Link from "next/link";
import FilterPanel from "./FilterPanel";
import PropertyCard from "./PropertyCard";
import { Grid, List } from "./Icons";
import { searchProperties } from "@/lib/data";
import type { Filters } from "@/lib/types";

export default async function Listings({ f, view, basePath = "/properties", lockListing }: { f: Filters; view: string; basePath?: string; lockListing?: "SALE" | "RENT" }) {
  const filters = lockListing ? { ...f, listing: lockListing } : f;
  const res = await searchProperties(filters);
  const qs = (over: Record<string, string | number>) => {
    const p = new URLSearchParams();
    Object.entries({ ...f, view, ...over }).forEach(([k, v]) => { if (v !== undefined && v !== "" && !(k === "listing" && lockListing)) p.set(k, String(v)); });
    return `${basePath}?${p.toString()}`;
  };
  return (
    <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
      <aside><FilterPanel f={f} view={view} basePath={basePath} lockListing={lockListing} /></aside>
      <div>
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted" aria-live="polite"><span className="font-semibold text-navy">{res.total}</span> {res.total === 1 ? "property" : "properties"} found</p>
          <div className="flex gap-1" aria-label="Layout">
            <Link href={qs({ view: "grid", page: 1 })} aria-label="Grid view" className={`p-2 ${view !== "list" ? "bg-navy text-white" : "text-muted"}`}><Grid /></Link>
            <Link href={qs({ view: "list", page: 1 })} aria-label="List view" className={`p-2 ${view === "list" ? "bg-navy text-white" : "text-muted"}`}><List /></Link>
          </div>
        </div>
        {res.items.length ? (
          <div className={view === "list" ? "grid gap-6" : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"}>
            {res.items.map((p) => <PropertyCard key={p.id} p={p} layout={view === "list" ? "list" : "grid"} />)}
          </div>
        ) : (
          <div className="bg-white p-12 text-center">
            <p className="font-serif text-2xl text-navy">No properties match your search.</p>
            <p className="mt-3 text-muted">Try widening your filters, or tell us what you are looking for and we will let you know when it comes up.</p>
            <div className="mt-6 flex justify-center gap-3"><Link href={basePath} className="btn-outline">Clear filters</Link><Link href="/contact" className="btn-primary">Tell us what you need</Link></div>
          </div>
        )}
        {res.pages > 1 && (
          <nav className="mt-12 flex justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: res.pages }, (_, i) => i + 1).map((n) => (
              <Link key={n} href={qs({ page: n })} aria-current={n === res.page ? "page" : undefined} className={`flex h-11 w-11 items-center justify-center border text-sm ${n === res.page ? "border-navy bg-navy text-white" : "border-neutral-300 hover:border-navy"}`}>{n}</Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
