import Link from "next/link";
import Logo from "@/components/Logo";
import { getSession } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { logout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s || !hasDb) return <>{children}</>;
  const links: [string, string, boolean][] = [
    ["/admin", "Dashboard", true], ["/admin/properties", "Properties", true], ["/admin/enquiries", "Enquiries", true],
    ["/admin/submissions", "Seller submissions", s.role !== "AGENT"], ["/admin/testimonials", "Testimonials", s.role !== "AGENT"],
    ["/admin/settings", "Website content", s.role !== "AGENT"], ["/admin/users", "Users", s.role === "SUPER_ADMIN"],
  ];
  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-navy p-6 text-white lg:min-h-screen">
        <Link href="/admin"><Logo light /></Link>
        <nav className="mt-10 flex flex-wrap gap-1 lg:flex-col">
          {links.filter(([, , ok]) => ok).map(([h, l]) => <Link key={h} href={h} className="px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">{l}</Link>)}
          <Link href="/" className="px-3 py-2 text-sm text-gold">View website ↗</Link>
        </nav>
        <div className="mt-10 border-t border-white/10 pt-5 text-xs text-white/60">
          <p>{s.name}</p><p className="uppercase tracking-wider">{s.role.replace("_", " ")}</p>
          <form action={logout}><button className="mt-3 text-gold">Sign out</button></form>
        </div>
      </aside>
      <div className="p-5 sm:p-10">{children}</div>
    </div>
  );
}
