import { desc } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveTestimonial } from "../actions";

export default async function Testimonials() {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const rows = await db().select().from(t.testimonials).orderBy(desc(t.testimonials.createdAt));
  const Form = ({ r }: { r?: (typeof rows)[number] }) => (
    <form action={saveTestimonial} className="grid gap-3 bg-white p-6 sm:grid-cols-[1fr_1fr_90px]">
      <input type="hidden" name="id" value={r?.id || ""} />
      <input name="name" placeholder="Client name" defaultValue={r?.name} required className="field" />
      <input name="context" placeholder="e.g. Sold a home in Bloemhof" defaultValue={r?.context || ""} className="field" />
      <input name="rating" type="number" min="1" max="5" defaultValue={r?.rating ?? 5} className="field" aria-label="Rating" />
      <textarea name="body" rows={3} placeholder="Testimonial, in the client's own words, with their permission" defaultValue={r?.body} required className="field sm:col-span-3" />
      <div className="flex items-center gap-6 sm:col-span-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="approved" defaultChecked={r?.approved} className="accent-navy" />Approved for the website</label>
        <button className="btn-primary !py-2">{r ? "Save" : "Add testimonial"}</button>
        {r && <button name="delete" value="1" className="text-sm text-red-700 underline">Remove</button>}
      </div>
    </form>
  );
  return (
    <div><h1 className="text-4xl">Testimonials</h1>
      <p className="mt-2 text-sm text-muted">Only publish genuine testimonials that clients have agreed to share.</p>
      <div className="mt-8 space-y-4"><Form />{rows.map((r) => <Form key={r.id} r={r} />)}</div></div>
  );
}
