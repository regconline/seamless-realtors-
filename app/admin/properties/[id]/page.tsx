import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import PropertyForm from "@/components/admin/PropertyForm";
import { db, schema as t } from "@/lib/db";
import { requireUser, isAdmin } from "@/lib/auth";

export default async function EditProperty({ params, searchParams }: { params: { id: string }; searchParams: { saved?: string; error?: string } }) {
  const u = await requireUser();
  const p = await db().query.properties.findFirst({
    where: eq(t.properties.id, params.id),
    with: { category: true, images: { orderBy: [asc(t.propertyImages.sortOrder)] }, amenities: { with: { amenity: true } } },
  });
  if (!p) notFound();
  if (u.role === "AGENT" && p.agentId !== u.uid) return <p>You can only edit your own listings.</p>;
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Edit property</h1>{p.published && <Link href={`/properties/${p.slug}`} className="text-sm text-navy underline" target="_blank">View on site ↗</Link>}</div>
      {searchParams.saved && <p className="mt-4 bg-green-50 p-3 text-sm text-green-800">Saved.</p>}
      {searchParams.error && <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">Please complete all required fields.</p>}
      <div className="mt-8"><PropertyForm canDelete={isAdmin(u)} p={{ ...p, categorySlug: p.category.slug, amenities: p.amenities.map((a) => a.amenity.name), images: p.images.map((i) => i.url) }} /></div>
    </div>
  );
}
