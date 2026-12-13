"use server";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { put } from "@vercel/blob";
import { z } from "zod";
import { db, hasDb, schema as t } from "@/lib/db";
import { COOKIE, signSession } from "@/lib/session";
import { requireUser, isAdmin } from "@/lib/auth";
import { rateLimited } from "@/lib/rate";
import { slugify } from "@/lib/format";
import { SETTING_KEYS } from "@/lib/settings-keys";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const n = (fd: FormData, k: string) => { const v = Number(s(fd, k)); return Number.isFinite(v) ? v : 0; };
const on = (fd: FormData, k: string) => fd.get(k) === "on";

export async function login(_: unknown, fd: FormData) {
  if (!hasDb) return { error: "The database is not connected yet." };
  const ip = headers().get("x-forwarded-for")?.split(",")[0] || "x";
  if (rateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) return { error: "Too many attempts. Try again in 15 minutes." };
  const email = s(fd, "email").toLowerCase();
  const [u] = await db().select().from(t.users).where(eq(t.users.email, email)).limit(1);
  if (!u || !u.active || !(await bcrypt.compare(s(fd, "password"), u.passwordHash))) return { error: "Incorrect email or password." };
  const token = await signSession({ uid: u.id, name: u.name, email: u.email, role: u.role });
  cookies().set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  redirect("/admin");
}
export async function logout() {
  cookies().delete(COOKIE);
  redirect("/admin/login");
}

// ---------- Properties ----------
const propSchema = z.object({
  title: z.string().min(3).max(160), description: z.string().min(10).max(10000),
  listingType: z.enum(["SALE", "RENT"]), status: z.enum(["AVAILABLE", "UNDER_OFFER", "SOLD", "RENTED"]),
  price: z.number().int().min(0), suburb: z.string().min(2).max(120), city: z.string().min(2).max(120), province: z.string().min(2).max(120),
  categorySlug: z.string().min(2),
});

async function uploadImages(fd: FormData) {
  const urls: string[] = [];
  if (!process.env.BLOB_READ_WRITE_TOKEN) return urls;
  const files = fd.getAll("upload").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 20);
  for (const f of files) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 8 * 1024 * 1024) continue;
    const b = await put(`properties/${Date.now()}-${Math.random().toString(36).slice(2)}.${f.type.split("/")[1]}`, f, { access: "public", contentType: f.type });
    urls.push(b.url);
  }
  return urls;
}

export async function saveProperty(fd: FormData) {
  const user = await requireUser();
  const id = s(fd, "id");
  const parsed = propSchema.safeParse({
    title: s(fd, "title"), description: s(fd, "description"), listingType: s(fd, "listingType"), status: s(fd, "status"),
    price: Math.round(n(fd, "price")), suburb: s(fd, "suburb"), city: s(fd, "city"), province: s(fd, "province"), categorySlug: s(fd, "category"),
  });
  if (!parsed.success) redirect(`/admin/properties/${id || "new"}?error=1`);
  const d = parsed.data;
  const x = db();
  const [cat] = await x.select().from(t.categories).where(eq(t.categories.slug, d.categorySlug)).limit(1);
  if (!cat) redirect(`/admin/properties/${id || "new"}?error=1`);
  const values = {
    title: d.title, description: d.description, listingType: d.listingType, status: d.status, price: d.price,
    suburb: d.suburb, city: d.city, province: d.province, address: s(fd, "address") || null, hideAddress: on(fd, "hideAddress"),
    latitude: s(fd, "latitude") ? n(fd, "latitude") : null, longitude: s(fd, "longitude") ? n(fd, "longitude") : null,
    bedrooms: n(fd, "bedrooms"), bathrooms: n(fd, "bathrooms"), garages: n(fd, "garages"), parking: n(fd, "parking"),
    floorSize: s(fd, "floorSize") ? n(fd, "floorSize") : null, landSize: s(fd, "landSize") ? n(fd, "landSize") : null, landSizeUnit: s(fd, "landSizeUnit") || "m²",
    featured: on(fd, "featured"), published: on(fd, "published"), seoTitle: s(fd, "seoTitle") || null, seoDescription: s(fd, "seoDescription") || null,
    categoryId: cat.id, updatedAt: new Date(),
  };
  let pid = id;
  if (id) {
    const [existing] = await x.select().from(t.properties).where(eq(t.properties.id, id)).limit(1);
    if (!existing) redirect("/admin/properties");
    if (user.role === "AGENT" && existing.agentId !== user.uid) redirect("/admin/properties?denied=1");
    await x.update(t.properties).set(values).where(eq(t.properties.id, id));
  } else {
    const ref = s(fd, "reference") || `SR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const slug = `${slugify(d.title)}-${slugify(d.suburb)}-${ref.toLowerCase().replace(/[^a-z0-9]/g, "")}`.slice(0, 100);
    const [row] = await x.insert(t.properties).values({ ...values, reference: ref, slug, agentId: user.uid }).returning({ id: t.properties.id });
    pid = row.id;
  }
  // amenities
  const names = s(fd, "amenities").split(/[\n,]/).map((a) => a.trim()).filter(Boolean).slice(0, 40);
  await x.delete(t.propertyAmenities).where(eq(t.propertyAmenities.propertyId, pid));
  for (const name of names) {
    const [a] = await x.insert(t.amenities).values({ name }).onConflictDoUpdate({ target: t.amenities.name, set: { name } }).returning({ id: t.amenities.id });
    await x.insert(t.propertyAmenities).values({ propertyId: pid, amenityId: a.id }).onConflictDoNothing();
  }
  // images: URLs (one per line, in order) + uploads
  const urls = [...s(fd, "imageUrls").split(/\n/).map((u) => u.trim()).filter((u) => /^https:\/\//.test(u)), ...(await uploadImages(fd))];
  await x.delete(t.propertyImages).where(eq(t.propertyImages.propertyId, pid));
  if (urls.length) await x.insert(t.propertyImages).values(urls.map((url, i) => ({ url, alt: d.title, sortOrder: i, propertyId: pid })));
  revalidatePath("/", "layout");
  redirect(`/admin/properties/${pid}?saved=1`);
}

export async function deleteProperty(fd: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  void user;
  await db().delete(t.properties).where(eq(t.properties.id, s(fd, "id")));
  revalidatePath("/", "layout");
  redirect("/admin/properties?deleted=1");
}

export async function quickUpdateProperty(fd: FormData) {
  const user = await requireUser();
  const id = s(fd, "id");
  const field = s(fd, "field");
  const value = s(fd, "value");
  const cond = user.role === "AGENT" ? and(eq(t.properties.id, id), eq(t.properties.agentId, user.uid)) : eq(t.properties.id, id);
  if (field === "status" && ["AVAILABLE", "UNDER_OFFER", "SOLD", "RENTED"].includes(value)) await db().update(t.properties).set({ status: value as "SOLD" }).where(cond);
  if (field === "published") await db().update(t.properties).set({ published: value === "true" }).where(cond);
  if (field === "featured") await db().update(t.properties).set({ featured: value === "true" }).where(cond);
  revalidatePath("/", "layout");
}

// ---------- Enquiries ----------
export async function updateEnquiry(fd: FormData) {
  const user = await requireUser();
  const id = s(fd, "id");
  const table = s(fd, "table");
  const status = s(fd, "status") as "NEW";
  if (!["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"].includes(status)) return;
  if (table === "viewing") await db().update(t.viewingRequests).set({ status }).where(eq(t.viewingRequests.id, id));
  else if (table === "sell") await db().update(t.sellerSubmissions).set({ status }).where(eq(t.sellerSubmissions.id, id));
  else {
    const follow = s(fd, "followUpAt");
    await db().update(t.enquiries).set({ status, followUpAt: follow ? new Date(follow) : null, assignedToId: s(fd, "assignedToId") || null }).where(eq(t.enquiries.id, id));
    const note = s(fd, "note");
    if (note) await db().insert(t.enquiryNotes).values({ enquiryId: id, body: note.slice(0, 4000), authorId: user.uid });
  }
  revalidatePath("/admin", "layout");
}

// ---------- Testimonials ----------
export async function saveTestimonial(fd: FormData) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const id = s(fd, "id");
  if (s(fd, "delete") === "1") { await db().delete(t.testimonials).where(eq(t.testimonials.id, id)); }
  else {
    const v = { name: s(fd, "name").slice(0, 120), context: s(fd, "context").slice(0, 160) || null, body: s(fd, "body").slice(0, 2000), rating: Math.min(5, Math.max(1, n(fd, "rating") || 5)), approved: on(fd, "approved") };
    if (!v.name || !v.body) return;
    if (id) await db().update(t.testimonials).set(v).where(eq(t.testimonials.id, id));
    else await db().insert(t.testimonials).values(v);
  }
  revalidatePath("/", "layout");
}

// ---------- Settings ----------
export async function saveSettings(fd: FormData) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  for (const key of SETTING_KEYS) {
    let value = key === "bioIsPlaceholder" ? (on(fd, key) ? "true" : "false") : s(fd, key).slice(0, 4000);
    if (key === "whatsapp") value = value.replace(/\D/g, "");
    await db().insert(t.settings).values({ key, value }).onConflictDoUpdate({ target: t.settings.key, set: { value } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}

// ---------- Users ----------
export async function saveUser(fd: FormData) {
  const me = await requireUser(["SUPER_ADMIN"]);
  const id = s(fd, "id");
  const role = s(fd, "role") as "SUPER_ADMIN" | "ADMIN" | "AGENT";
  if (!["SUPER_ADMIN", "ADMIN", "AGENT"].includes(role)) return;
  const pw = s(fd, "password");
  if (id) {
    if (id === me.uid && role !== "SUPER_ADMIN") return;
    await db().update(t.users).set({ role, active: on(fd, "active"), ...(pw.length >= 10 ? { passwordHash: await bcrypt.hash(pw, 12) } : {}) }).where(eq(t.users.id, id));
  } else {
    const email = s(fd, "email").toLowerCase();
    if (!z.string().email().safeParse(email).success || pw.length < 10) return;
    await db().insert(t.users).values({ name: s(fd, "name") || email, email, role, passwordHash: await bcrypt.hash(pw, 12) }).onConflictDoNothing();
  }
  revalidatePath("/admin/users");
}

export async function canEditAll() {
  const u = await requireUser();
  return isAdmin(u);
}
