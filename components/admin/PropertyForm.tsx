import { CATEGORIES } from "@/lib/categories";
import { statusLabel } from "@/lib/format";
import { saveProperty, deleteProperty } from "@/app/admin/actions";

type P = {
  id?: string; reference?: string; title?: string; description?: string; listingType?: string; status?: string; price?: number;
  suburb?: string; city?: string; province?: string; address?: string | null; hideAddress?: boolean; latitude?: number | null; longitude?: number | null;
  bedrooms?: number; bathrooms?: number; garages?: number; parking?: number; floorSize?: number | null; landSize?: number | null; landSizeUnit?: string;
  featured?: boolean; published?: boolean; seoTitle?: string | null; seoDescription?: string | null; categorySlug?: string; amenities?: string[]; images?: string[];
};

const F = ({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) => (
  <label className={wide ? "sm:col-span-2 lg:col-span-4" : ""}><span className="label">{label}</span>{children}</label>
);

export default function PropertyForm({ p = {}, canDelete }: { p?: P; canDelete: boolean }) {
  const v = (x: unknown) => (x === null || x === undefined ? "" : String(x));
  return (
    <>
      <form action={saveProperty} className="grid gap-5 bg-white p-6 sm:grid-cols-2 lg:grid-cols-4">
        <input type="hidden" name="id" value={v(p.id)} />
        <F label="Title *" wide><input name="title" required defaultValue={v(p.title)} className="field" /></F>
        <F label="Reference (auto if blank)"><input name="reference" defaultValue={v(p.reference)} disabled={!!p.id} className="field" /></F>
        <F label="Category *"><select name="category" defaultValue={v(p.categorySlug)} className="field" required>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></F>
        <F label="Listing *"><select name="listingType" defaultValue={v(p.listingType || "SALE")} className="field"><option value="SALE">For sale</option><option value="RENT">To rent</option></select></F>
        <F label="Status"><select name="status" defaultValue={v(p.status || "AVAILABLE")} className="field">{Object.entries(statusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></F>
        <F label="Price (R; monthly for rentals) *"><input name="price" type="number" min="0" required defaultValue={v(p.price)} className="field" /></F>
        <F label="Suburb *"><input name="suburb" required defaultValue={v(p.suburb)} className="field" /></F>
        <F label="City *"><input name="city" required defaultValue={v(p.city)} className="field" /></F>
        <F label="Province *"><input name="province" required defaultValue={v(p.province || "North West")} className="field" /></F>
        <F label="Street address"><input name="address" defaultValue={v(p.address)} className="field" /></F>
        <F label="Latitude"><input name="latitude" defaultValue={v(p.latitude)} className="field" /></F>
        <F label="Longitude"><input name="longitude" defaultValue={v(p.longitude)} className="field" /></F>
        {(["bedrooms", "bathrooms", "garages", "parking"] as const).map((k) => <F key={k} label={k[0].toUpperCase() + k.slice(1)}><input name={k} type="number" min="0" defaultValue={v(p[k] ?? 0)} className="field" /></F>)}
        <F label="Floor area (m²)"><input name="floorSize" type="number" min="0" defaultValue={v(p.floorSize)} className="field" /></F>
        <F label="Land size"><input name="landSize" type="number" step="any" min="0" defaultValue={v(p.landSize)} className="field" /></F>
        <F label="Land unit"><select name="landSizeUnit" defaultValue={v(p.landSizeUnit || "m²")} className="field"><option>m²</option><option>ha</option></select></F>
        <F label="Description *" wide><textarea name="description" rows={7} required defaultValue={v(p.description)} className="field" /></F>
        <F label="Features and amenities (one per line or comma-separated)" wide><textarea name="amenities" rows={3} defaultValue={(p.amenities || []).join("\n")} className="field" /></F>
        <F label="Image URLs (https, one per line; first is the cover)" wide><textarea name="imageUrls" rows={4} defaultValue={(p.images || []).join("\n")} className="field font-mono text-xs" /></F>
        <F label="Upload photographs (needs Vercel Blob storage)" wide><input name="upload" type="file" multiple accept="image/jpeg,image/png,image/webp" className="field" /></F>
        <F label="SEO title"><input name="seoTitle" defaultValue={v(p.seoTitle)} className="field" /></F>
        <F label="SEO description" wide><input name="seoDescription" defaultValue={v(p.seoDescription)} className="field" /></F>
        <div className="flex flex-wrap gap-6 sm:col-span-2 lg:col-span-4">
          {([["hideAddress", "Hide exact address (owner privacy)", p.hideAddress ?? true], ["featured", "Featured on homepage", p.featured], ["published", "Published", p.published]] as const).map(([k, l, d]) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" name={k} defaultChecked={!!d} className="h-4 w-4 accent-navy" />{l}</label>
          ))}
        </div>
        <div className="sm:col-span-2 lg:col-span-4"><button className="btn-primary">Save property</button></div>
      </form>
      {p.id && canDelete && (
        <form action={deleteProperty} className="mt-6"><input type="hidden" name="id" value={p.id} /><button className="text-sm text-red-700 underline">Delete this property permanently</button></form>
      )}
    </>
  );
}
