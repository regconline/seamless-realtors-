import Link from "next/link";
import { and, desc, eq, gte, lte, type SQL } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateEnquiry } from "../actions";

const STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"];
const fmt = (d: Date) => new Date(d).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" });

export default async function Enquiries({ searchParams }: { searchParams: { tab?: string; property?: string; from?: string; to?: string; status?: string } }) {
  const u = await requireUser();
  const x = db();
  const tab = searchParams.tab === "viewings" ? "viewings" : "enquiries";
  const props = await x.select({ id: t.properties.id, ref: t.properties.reference, title: t.properties.title, agentId: t.properties.agentId }).from(t.properties);
  const mine = new Set(props.filter((p) => p.agentId === u.uid).map((p) => p.id));
  const users = u.role === "AGENT" ? [] : await x.select({ id: t.users.id, name: t.users.name }).from(t.users);
  const tbl = tab === "viewings" ? t.viewingRequests : t.enquiries;
  const w: SQL[] = [];
  if (searchParams.property) w.push(eq(tbl.propertyId, searchParams.property));
  if (searchParams.status) w.push(eq(tbl.status, searchParams.status as "NEW"));
  if (searchParams.from) w.push(gte(tbl.createdAt, new Date(searchParams.from)));
  if (searchParams.to) w.push(lte(tbl.createdAt, new Date(searchParams.to + "T23:59:59")));
  const where = w.length ? and(...w) : undefined;
  const enquiries = tab === "enquiries" ? await x.query.enquiries.findMany({ where, with: { property: true, notes: { with: { author: true } }, assignedTo: true }, orderBy: [desc(t.enquiries.createdAt)], limit: 200 }) : [];
  const viewings = tab === "viewings" ? await x.query.viewingRequests.findMany({ where, with: { property: true }, orderBy: [desc(t.viewingRequests.createdAt)], limit: 200 }) : [];
  // Agents only see enquiries for their own listings or assigned to them.
  const visible = enquiries.filter((e) => u.role !== "AGENT" || (e.propertyId && mine.has(e.propertyId)) || e.assignedToId === u.uid);
  const visibleV = viewings.filter((v) => u.role !== "AGENT" || (v.propertyId && mine.has(v.propertyId)));

  return (
    <div>
      <h1 className="text-4xl">Enquiries</h1>
      <div className="mt-6 flex gap-2">
        <Link href="/admin/enquiries" className={`px-4 py-2 text-sm ${tab === "enquiries" ? "bg-navy text-white" : "bg-white"}`}>Enquiries</Link>
        <Link href="/admin/enquiries?tab=viewings" className={`px-4 py-2 text-sm ${tab === "viewings" ? "bg-navy text-white" : "bg-white"}`}>Viewing requests</Link>
      </div>
      <form className="mt-6 grid gap-3 bg-white p-4 sm:grid-cols-5">
        <input type="hidden" name="tab" value={tab} />
        <select name="property" defaultValue={searchParams.property || ""} className="field"><option value="">All properties</option>{props.map((p) => <option key={p.id} value={p.id}>{p.ref} · {p.title}</option>)}</select>
        <select name="status" defaultValue={searchParams.status || ""} className="field"><option value="">Any status</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <input type="date" name="from" defaultValue={searchParams.from} className="field" aria-label="From date" />
        <input type="date" name="to" defaultValue={searchParams.to} className="field" aria-label="To date" />
        <button className="btn-primary">Filter</button>
      </form>
      <div className="mt-6 space-y-4">
        {tab === "enquiries" && visible.map((e) => (
          <div key={e.id} className="bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-medium text-navy">{e.name} <span className="ml-2 text-xs uppercase tracking-wider text-muted">{e.kind}</span></p>
                <p className="text-sm text-muted">{e.email}{e.phone && ` · ${e.phone}`}{e.preferredContact && ` · prefers ${e.preferredContact}`}</p>
                {e.property && <p className="text-sm">Property: {e.property.reference} · {e.property.title}</p>}</div>
              <p className="text-xs text-muted">{fmt(e.createdAt)}</p>
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm">{e.message}</p>
            {e.notes.length > 0 && <ul className="mt-4 space-y-1 border-l-2 border-gold pl-4 text-xs text-muted">{e.notes.map((n) => <li key={n.id}>{fmt(n.createdAt)} · {n.author?.name || "System"}: {n.body}</li>)}</ul>}
            <form action={updateEnquiry} className="mt-4 grid gap-2 sm:grid-cols-[150px_180px_180px_1fr_auto]">
              <input type="hidden" name="id" value={e.id} /><input type="hidden" name="table" value="enquiry" />
              <select name="status" defaultValue={e.status} className="field !py-2">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              {u.role !== "AGENT" ? <select name="assignedToId" defaultValue={e.assignedToId || ""} className="field !py-2"><option value="">Unassigned</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select> : <input type="hidden" name="assignedToId" value={e.assignedToId || ""} />}
              <input type="date" name="followUpAt" defaultValue={e.followUpAt ? new Date(e.followUpAt).toISOString().slice(0, 10) : ""} className="field !py-2" aria-label="Follow-up date" />
              <input name="note" placeholder="Add an internal note or log a call…" className="field !py-2" />
              <button className="btn-primary !py-2">Update</button>
            </form>
          </div>
        ))}
        {tab === "viewings" && visibleV.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center justify-between gap-4 bg-white p-6">
            <div><p className="font-medium text-navy">{v.name}</p><p className="text-sm text-muted">{v.email} · {v.phone}{v.preferredDate && ` · preferred ${v.preferredDate}`}</p>
              {v.property && <p className="text-sm">Property: {v.property.reference} · {v.property.title}</p>}{v.message && <p className="mt-2 text-sm">{v.message}</p>}</div>
            <form action={updateEnquiry} className="flex gap-2"><input type="hidden" name="id" value={v.id} /><input type="hidden" name="table" value="viewing" />
              <select name="status" defaultValue={v.status} className="field !py-2">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select><button className="btn-primary !py-2">Update</button></form>
          </div>
        ))}
        {((tab === "enquiries" && !visible.length) || (tab === "viewings" && !visibleV.length)) && <p className="bg-white p-10 text-center text-muted">Nothing here yet.</p>}
      </div>
    </div>
  );
}
