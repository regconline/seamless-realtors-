import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export default async function Dashboard({ searchParams }: { searchParams: { denied?: string } }) {
  await requireUser();
  const x = db();
  const c = async (q: Promise<{ n: number }[]>) => (await q)[0].n;
  const p = t.properties;
  const [total, active, sold, rentals, pending, enq, newEnq, viewings, subs] = await Promise.all([
    c(x.select({ n: count() }).from(p)),
    c(x.select({ n: count() }).from(p).where(eq(p.status, "AVAILABLE"))),
    c(x.select({ n: count() }).from(p).where(eq(p.status, "SOLD"))),
    c(x.select({ n: count() }).from(p).where(eq(p.listingType, "RENT"))),
    c(x.select({ n: count() }).from(p).where(eq(p.published, false))),
    c(x.select({ n: count() }).from(t.enquiries)),
    c(x.select({ n: count() }).from(t.enquiries).where(eq(t.enquiries.status, "NEW"))),
    c(x.select({ n: count() }).from(t.viewingRequests)),
    c(x.select({ n: count() }).from(t.sellerSubmissions)),
  ]);
  const stats: [string, number, string][] = [
    ["Total properties", total, "/admin/properties"], ["Active listings", active, "/admin/properties"], ["Sold", sold, "/admin/properties"],
    ["Rental properties", rentals, "/admin/properties"], ["Pending (unpublished)", pending, "/admin/properties"], ["Total enquiries", enq, "/admin/enquiries"],
    ["New enquiries", newEnq, "/admin/enquiries"], ["Viewing requests", viewings, "/admin/enquiries?tab=viewings"], ["Seller submissions", subs, "/admin/submissions"],
  ];
  return (
    <div>
      {searchParams.denied && <p className="mb-6 bg-red-50 p-4 text-sm text-red-700">You do not have permission for that page.</p>}
      <h1 className="text-4xl">Dashboard</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([l, v, h]) => <Link key={l} href={h} className="bg-white p-6 hover:shadow"><p className="label">{l}</p><p className="mt-2 font-serif text-4xl text-navy">{v}</p></Link>)}
      </div>
      <div className="mt-8 flex gap-3"><Link href="/admin/properties/new" className="btn-primary">Add property</Link><Link href="/admin/enquiries" className="btn-outline">View enquiries</Link></div>
    </div>
  );
}
