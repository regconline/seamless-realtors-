import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { put } from "@vercel/blob";
import { hasDb, db, schema as t } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { notify } from "@/lib/email";
import { rateLimited } from "@/lib/rate";

export const runtime = "nodejs";

const str = (max = 200) => z.string().trim().max(max);
const base = { name: str(120).min(2), email: str(160).email(), phone: str(40).optional() };

const schemas = {
  property: z.object({ ...base, message: str(3000).min(2), preferredContact: str(30).optional(), propertyId: str(60).optional(), propertyRef: str(60).optional(), propertyTitle: str(200).optional() }),
  contact: z.object({ ...base, message: str(3000).min(2), subject: str(120).optional() }),
  buyer: z.object({ ...base, message: str(3000).min(2), budget: str(60).optional(), area: str(120).optional() }),
  rental: z.object({ ...base, message: str(3000).min(2), area: str(120).optional(), budget: str(60).optional() }),
  viewing: z.object({ ...base, phone: str(40).min(9), preferredDate: str(40).optional(), message: str(2000).optional(), propertyId: str(60).optional(), propertyRef: str(60).optional(), propertyTitle: str(200).optional() }),
  sell: z.object({ ...base, phone: str(40).min(9), location: str(200).min(2), propertyType: str(60).min(2), estimatedPrice: str(20).optional(), bedrooms: str(5).optional(), bathrooms: str(5).optional(), details: str(3000).optional() }),
};
type Kind = keyof typeof schemas;
const titles: Record<Kind, string> = {
  property: "New property enquiry", contact: "New contact enquiry", buyer: "New buyer enquiry",
  rental: "New rental enquiry", viewing: "New viewing request", sell: "New seller submission",
};
const num = (v?: string) => { const n = parseInt((v || "").replace(/\D/g, ""), 10); return Number.isFinite(n) ? n : null; };
const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: Request) {
  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(`form:${ip}`, 8)) return NextResponse.json({ error: "Too many submissions. Please try again in a few minutes." }, { status: 429 });

  let fd: FormData;
  try { fd = await req.formData(); } catch { return NextResponse.json({ error: "Invalid submission." }, { status: 400 }); }
  if (fd.get("company")) return NextResponse.json({ ok: true }); // honeypot: silently drop bots
  const kind = String(fd.get("kind") || "") as Kind;
  if (!(kind in schemas)) return NextResponse.json({ error: "Unknown form." }, { status: 400 });
  if (fd.get("consent") !== "yes") return NextResponse.json({ error: "Please accept the privacy notice." }, { status: 400 });

  const raw: Record<string, string> = {};
  fd.forEach((v, k) => { if (typeof v === "string" && v !== "") raw[k] = v; });
  const parsed = schemas[kind].safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Please check the highlighted details and try again." }, { status: 422 });
  const d = parsed.data as Record<string, string | undefined>;

  // Optional photo uploads (seller submissions) to Vercel Blob
  const photos: string[] = [];
  if (kind === "sell" && process.env.BLOB_READ_WRITE_TOKEN) {
    const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 8);
    for (const f of files) {
      if (!IMG_TYPES.includes(f.type) || f.size > 5 * 1024 * 1024) continue;
      const ext = f.type.split("/")[1];
      const blob = await put(`submissions/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`, f, { access: "public", contentType: f.type });
      photos.push(blob.url);
    }
  }

  let stored = false;
  if (hasDb) {
    try {
      const x = db();
      let propertyId: string | null = null;
      if (d.propertyId) {
        const found = await x.select({ id: t.properties.id }).from(t.properties).where(eq(t.properties.id, d.propertyId)).limit(1);
        propertyId = found[0]?.id ?? null;
      }
      if (kind === "viewing") {
        await x.insert(t.viewingRequests).values({ name: d.name!, email: d.email!, phone: d.phone!, preferredDate: d.preferredDate, message: d.message, propertyId });
      } else if (kind === "sell") {
        await x.insert(t.sellerSubmissions).values({ name: d.name!, email: d.email!, phone: d.phone!, location: d.location!, propertyType: d.propertyType!, estimatedPrice: num(d.estimatedPrice), bedrooms: num(d.bedrooms), bathrooms: num(d.bathrooms), details: d.details, photos });
      } else {
        const extra = [d.subject && `Subject: ${d.subject}`, d.area && `Area: ${d.area}`, d.budget && `Budget: ${d.budget}`].filter(Boolean).join("\n");
        await x.insert(t.enquiries).values({
          kind: ({ property: "PROPERTY", contact: "CONTACT", buyer: "BUYER", rental: "RENTAL" } as const)[kind as "property"],
          name: d.name!, email: d.email!, phone: d.phone, preferredContact: d.preferredContact,
          message: extra ? `${extra}\n\n${d.message}` : d.message!, propertyId,
        });
      }
      stored = true;
    } catch (e) {
      console.error("form store failed", e);
    }
  }

  const s = await getSettings();
  const { kind: _k, consent: _c, propertyId: _p, ...fieldsForEmail } = { ...d, kind, consent: "" } as Record<string, string | undefined>;
  const emailed = await notify(s.notifyEmail, titles[kind] + (d.propertyRef ? ` · ${d.propertyRef}` : ""), { ...fieldsForEmail, photos: photos.join("\n") || undefined });

  if (!stored && !emailed) {
    // No database or email configured yet: hand the enquiry to WhatsApp so it is never lost.
    const nice: Record<string, string> = { name: "Name", email: "Email", phone: "Phone", message: "Message", preferredContact: "Preferred contact", propertyRef: "Property ref", propertyTitle: "Property", subject: "Interested in", budget: "Budget", area: "Area", preferredDate: "Preferred date", location: "Location", propertyType: "Property type", estimatedPrice: "Estimated price", bedrooms: "Bedrooms", bathrooms: "Bathrooms", details: "Details" };
    const lines = Object.entries(fieldsForEmail).filter(([, v]) => v).map(([k, v]) => `${nice[k] || k}: ${v}`).join("\n");
    const text = `Good day, ${titles[kind].replace("New ", "")} from the website:\n${lines}`;
    return NextResponse.json({ whatsapp: `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(text)}` }, { status: 202 });
  }
  return NextResponse.json({ ok: true });
}
