import "server-only";
import { unstable_noStore as noStore } from "next/cache";
import { and, or, ilike, eq, gte, lte, inArray, desc, asc, count, type SQL } from "drizzle-orm";
import { hasDb, db, schema as t } from "./db";
import { DEFAULT_SETTINGS, DEMO_PROPERTIES } from "./demo";
import { RESIDENTIAL } from "./categories";
import type { Filters, PropertyView, SiteSettings } from "./types";

export const PAGE_SIZE = 9;

const withRel = { category: true as const, images: { orderBy: [asc(t.propertyImages.sortOrder)] }, amenities: { with: { amenity: true as const } } };

// Row shape from the relational query
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toView(p: any): PropertyView {
  return {
    ...p,
    category: { name: p.category.name, slug: p.category.slug },
    amenities: p.amenities.map((a: { amenity: { name: string } }) => a.amenity.name),
    images: p.images.map((i: { url: string; alt: string }) => ({ url: i.url, alt: i.alt || p.title })),
    createdAt: new Date(p.createdAt).toISOString(),
  };
}

function matches(p: PropertyView, f: Filters) {
  if (f.q) {
    const q = f.q.toLowerCase();
    if (![p.suburb, p.city, p.province, p.title, p.reference].some((s) => s.toLowerCase().includes(q))) return false;
  }
  if (f.type === "residential") { if (!RESIDENTIAL.includes(p.category.slug)) return false; }
  else if (f.type && p.category.slug !== f.type) return false;
  if (f.listing && p.listingType !== f.listing) return false;
  if (f.min && p.price < f.min) return false;
  if (f.max && p.price > f.max) return false;
  if (f.beds && p.bedrooms < f.beds) return false;
  if (f.baths && p.bathrooms < f.baths) return false;
  if (f.parking && p.parking + p.garages < f.parking) return false;
  if (f.status && p.status !== f.status) return false;
  return true;
}

function sortList(list: PropertyView[], sort?: string) {
  const l = [...list];
  if (sort === "price_asc") l.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") l.sort((a, b) => b.price - a.price);
  else l.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return l;
}

export async function searchProperties(f: Filters) {
  noStore();
  const page = Math.max(1, f.page || 1);
  if (hasDb) {
    const d = db();
    const w: SQL[] = [eq(t.properties.published, true)];
    if (f.q) { const q = `%${f.q}%`; w.push(or(ilike(t.properties.suburb, q), ilike(t.properties.city, q), ilike(t.properties.province, q), ilike(t.properties.title, q), ilike(t.properties.reference, q))!); }
    if (f.type) {
      const slugs = f.type === "residential" ? RESIDENTIAL : [f.type];
      w.push(inArray(t.properties.categoryId, d.select({ id: t.categories.id }).from(t.categories).where(inArray(t.categories.slug, slugs))));
    }
    if (f.listing === "SALE" || f.listing === "RENT") w.push(eq(t.properties.listingType, f.listing));
    if (f.min) w.push(gte(t.properties.price, f.min));
    if (f.max) w.push(lte(t.properties.price, f.max));
    if (f.beds) w.push(gte(t.properties.bedrooms, f.beds));
    if (f.baths) w.push(gte(t.properties.bathrooms, f.baths));
    if (f.parking) w.push(gte(t.properties.parking, f.parking));
    if (f.status && ["AVAILABLE", "UNDER_OFFER", "SOLD", "RENTED"].includes(f.status)) w.push(eq(t.properties.status, f.status as "AVAILABLE"));
    const where = and(...w);
    const orderBy = f.sort === "price_asc" ? [asc(t.properties.price)] : f.sort === "price_desc" ? [desc(t.properties.price)] : [desc(t.properties.createdAt)];
    const [[{ n }], rows] = await Promise.all([
      d.select({ n: count() }).from(t.properties).where(where),
      d.query.properties.findMany({ where, orderBy, with: withRel, offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
    ]);
    return { total: n, page, pages: Math.max(1, Math.ceil(n / PAGE_SIZE)), items: rows.map(toView) };
  }
  const all = sortList(DEMO_PROPERTIES.filter((p) => matches(p, f)), f.sort);
  return { total: all.length, page, pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)), items: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) };
}

export async function getFeatured(limit = 6) {
  noStore();
  if (hasDb) {
    const rows = await db().query.properties.findMany({ where: and(eq(t.properties.published, true), eq(t.properties.featured, true)), with: withRel, orderBy: [desc(t.properties.createdAt)], limit });
    return rows.map(toView);
  }
  return DEMO_PROPERTIES.filter((p) => p.featured).slice(0, limit);
}

export async function getProperty(slug: string) {
  noStore();
  if (hasDb) {
    const p = await db().query.properties.findFirst({ where: and(eq(t.properties.slug, slug), eq(t.properties.published, true)), with: withRel });
    return p ? toView(p) : null;
  }
  return DEMO_PROPERTIES.find((p) => p.slug === slug) ?? null;
}

export async function getSimilar(p: PropertyView, limit = 3) {
  const res = await searchProperties({ listing: p.listingType });
  const pool = (await searchProperties({})).items;
  const scored = [...res.items, ...pool]
    .filter((x, i, arr) => x.id !== p.id && arr.findIndex((y) => y.id === x.id) === i)
    .map((x) => ({ x, s: (x.city === p.city ? 2 : 0) + (x.category.slug === p.category.slug ? 2 : 0) + (Math.abs(x.price - p.price) < p.price * 0.4 ? 1 : 0) }))
    .sort((a, b) => b.s - a.s);
  return scored.slice(0, limit).map((s) => s.x);
}

export async function getAllSlugs() {
  if (hasDb) return (await db().select({ slug: t.properties.slug, updated: t.properties.updatedAt }).from(t.properties).where(eq(t.properties.published, true)));
  return DEMO_PROPERTIES.map((p) => ({ slug: p.slug, updated: new Date(p.createdAt) }));
}

export async function getSettings(): Promise<SiteSettings> {
  noStore();
  if (!hasDb) return DEFAULT_SETTINGS;
  try {
    const rows = await db().select().from(t.settings);
    const s = { ...DEFAULT_SETTINGS } as Record<string, string>;
    rows.forEach((r) => { if (r.key in s) s[r.key] = r.value; });
    return s as unknown as SiteSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getTestimonials() {
  noStore();
  if (!hasDb) return [];
  try {
    return await db().select().from(t.testimonials).where(eq(t.testimonials.approved, true)).orderBy(desc(t.testimonials.createdAt)).limit(6);
  } catch { return []; }
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : undefined) || undefined;
  const n = (k: string) => { const v = Number(s(k)); return Number.isFinite(v) && v > 0 ? v : undefined; };
  return { q: s("q"), type: s("type"), listing: s("listing"), min: n("min"), max: n("max"), beds: n("beds"), baths: n("baths"), parking: n("parking"), status: s("status"), sort: s("sort"), page: n("page") };
}
