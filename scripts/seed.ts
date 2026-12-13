import postgres from "postgres";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import * as t from "../lib/schema";
import { CATEGORIES } from "../lib/categories";
import { DEMO_PROPERTIES, DEFAULT_SETTINGS } from "../lib/demo";

const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!url) throw new Error("Set DATABASE_URL first");
if (!email || !password || password.length < 10) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters)");

const client = postgres(url, { max: 1, ssl: "require" });
const db = drizzle(client, { schema: t });

await db.insert(t.users).values({ name: "Hamilton Saba", email: email.toLowerCase(), role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 12) }).onConflictDoNothing();
for (const c of CATEGORIES) await db.insert(t.categories).values(c).onConflictDoNothing();
for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) await db.insert(t.settings).values({ key, value }).onConflictDoNothing();

if (process.env.SEED_DEMO !== "false") {
  const cats = await db.select().from(t.categories);
  for (const p of DEMO_PROPERTIES) {
    const cat = cats.find((c) => c.slug === p.category.slug)!;
    const [row] = await db.insert(t.properties).values({
      slug: p.slug, reference: p.reference, title: p.title, description: p.description, listingType: p.listingType, status: p.status, price: p.price,
      suburb: p.suburb, city: p.city, province: p.province, hideAddress: true, latitude: p.latitude, longitude: p.longitude,
      bedrooms: p.bedrooms, bathrooms: p.bathrooms, garages: p.garages, parking: p.parking, floorSize: p.floorSize, landSize: p.landSize, landSizeUnit: p.landSizeUnit,
      featured: p.featured, published: true, isDemo: true, categoryId: cat.id,
    }).onConflictDoNothing().returning({ id: t.properties.id });
    if (!row) continue;
    await db.insert(t.propertyImages).values(p.images.map((im, i) => ({ url: im.url, alt: im.alt, sortOrder: i, propertyId: row.id })));
    for (const name of p.amenities) {
      const [a] = await db.insert(t.amenities).values({ name }).onConflictDoUpdate({ target: t.amenities.name, set: { name } }).returning({ id: t.amenities.id });
      await db.insert(t.propertyAmenities).values({ propertyId: row.id, amenityId: a.id }).onConflictDoNothing();
    }
  }
}
await client.end();
console.log("Seed complete");
