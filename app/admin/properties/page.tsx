import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { priceLabel, statusLabel } from "@/lib/format";
import { quickUpdateProperty } from "../actions";

export default async function AdminProperties({ searchParams }: { searchParams: { deleted?: string; denied?: string } }) {
  const u = await requireUser();
  const rows = await db().query.properties.findMany({
    where: u.role === "AGENT" ? eq(t.properties.agentId, u.uid) : undefined,
    with: { category: true }, orderBy: [desc(t.properties.createdAt)],
  });
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Properties</h1><Link href="/admin/properties/new" className="btn-primary">Add property</Link></div>
      {searchParams.deleted && <p className="mt-4 bg-green-50 p-3 text-sm text-green-800">Property deleted.</p>}
      {searchParams.denied && <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">You can only edit your own listings.</p>}
      <div className="mt-8 overflow-x-auto bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-navy text-xs uppercase tracking-wider text-white"><tr>{["Ref", "Title", "Type", "Price", "Status", "Published", "Featured", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-neutral-100">
                <td className="px-4 py-3 font-mono text-xs">{p.reference}</td>
                <td className="px-4 py-3"><p className="font-medium text-navy">{p.title}</p><p className="text-xs text-muted">{p.suburb}, {p.city}{p.isDemo && " · demo"}</p></td>
                <td className="px-4 py-3">{p.category.name}</td>
                <td className="px-4 py-3">{priceLabel(p.price, p.listingType)}</td>
                <td className="px-4 py-3">
                  <form action={quickUpdateProperty} className="flex gap-1"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="status" />
                    <select name="value" defaultValue={p.status} className="border px-2 py-1">{Object.entries(statusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button className="px-2 text-xs text-navy underline">Set</button></form>
                </td>
                {(["published", "featured"] as const).map((f) => (
                  <td key={f} className="px-4 py-3">
                    <form action={quickUpdateProperty}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value={f} /><input type="hidden" name="value" value={String(!p[f])} />
                      <button className={`px-2 py-1 text-xs ${p[f] ? "bg-navy text-white" : "border"}`}>{p[f] ? "Yes" : "No"}</button></form>
                  </td>
                ))}
                <td className="px-4 py-3"><Link href={`/admin/properties/${p.id}`} className="text-navy underline">Edit</Link></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">No properties yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
