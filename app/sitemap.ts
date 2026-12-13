import type { MetadataRoute } from "next";
import { getAllSlugs } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { DEMO_PROPERTIES } from "@/lib/demo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/properties", "/buy", "/rent", "/sell", "/about", "/contact", "/privacy", "/terms"].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
  const demo = new Set(DEMO_PROPERTIES.map((p) => p.slug));
  const props = (await getAllSlugs()).filter((s) => !demo.has(s.slug)).map((s) => ({ url: `${SITE_URL}/properties/${s.slug}`, lastModified: s.updated, priority: 0.8 }));
  return [...pages, ...props];
}
