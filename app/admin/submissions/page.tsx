import { desc } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rand } from "@/lib/format";
import { updateEnquiry } from "../actions";

export default async function Submissions() {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const rows = await db().select().from(t.sellerSubmissions).orderBy(desc(t.sellerSubmissions.createdAt)).limit(200);
  return (
    <div>
      <h1 className="text-4xl">Seller submissions</h1>
      <p className="mt-2 text-sm text-muted">Submissions are never published automatically. Create a listing under Properties once a mandate is signed.</p>
      <div className="mt-8 space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="bg-white p-6">
            <div className="flex flex-wrap justify-between gap-3">
              <div><p className="font-medium text-navy">{r.name} · {r.propertyType} in {r.location}</p><p className="text-sm text-muted">{r.email} · {r.phone}</p>
                <p className="text-sm">{r.estimatedPrice ? rand(r.estimatedPrice) : "No price given"}{r.bedrooms ? ` · ${r.bedrooms} bed` : ""}{r.bathrooms ? ` · ${r.bathrooms} bath` : ""}</p></div>
              <form action={updateEnquiry} className="flex gap-2"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="table" value="sell" />
                <select name="status" defaultValue={r.status} className="field !py-2">{["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn-primary !py-2">Update</button></form>
            </div>
            {r.details && <p className="mt-3 whitespace-pre-wrap text-sm">{r.details}</p>}
            {r.photos.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{r.photos.map((p) => <a key={p} href={p} target="_blank" rel="noopener noreferrer"><img src={p} alt="Submitted property" className="h-20 w-28 object-cover" /></a>)}</div>}
          </div>
        ))}
        {!rows.length && <p className="bg-white p-10 text-center text-muted">No submissions yet.</p>}
      </div>
    </div>
  );
}
