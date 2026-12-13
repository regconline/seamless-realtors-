import { asc } from "drizzle-orm";
import { db, schema as t } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { saveUser } from "../actions";

export default async function Users() {
  await requireUser(["SUPER_ADMIN"]);
  const rows = await db().select({ id: t.users.id, name: t.users.name, email: t.users.email, role: t.users.role, active: t.users.active }).from(t.users).orderBy(asc(t.users.createdAt));
  const roles = ["SUPER_ADMIN", "ADMIN", "AGENT"];
  return (
    <div><h1 className="text-4xl">Users</h1>
      <form action={saveUser} className="mt-8 grid gap-3 bg-white p-6 sm:grid-cols-5">
        <input name="name" placeholder="Name" className="field" /><input name="email" type="email" required placeholder="Email" className="field" />
        <input name="password" type="password" required minLength={10} placeholder="Password (10+ characters)" className="field" />
        <select name="role" className="field">{roles.map((r) => <option key={r}>{r}</option>)}</select><button className="btn-primary">Add user</button>
      </form>
      <div className="mt-6 space-y-2">{rows.map((u) => (
        <form key={u.id} action={saveUser} className="grid items-center gap-3 bg-white p-4 sm:grid-cols-[1fr_160px_100px_200px_auto]">
          <input type="hidden" name="id" value={u.id} /><p><span className="font-medium text-navy">{u.name}</span><span className="block text-xs text-muted">{u.email}</span></p>
          <select name="role" defaultValue={u.role} className="field !py-2">{roles.map((r) => <option key={r}>{r}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} className="accent-navy" />Active</label>
          <input name="password" type="password" placeholder="New password (optional)" className="field !py-2" /><button className="btn-outline !py-2">Save</button>
        </form>))}</div>
    </div>
  );
}
