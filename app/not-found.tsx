import Link from "next/link";
export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center bg-ivory pt-24"><div className="wrap text-center">
      <p className="eyebrow">404</p><h1 className="mt-4 text-5xl">This page has moved on.</h1>
      <p className="mt-4 text-muted">The property or page you are looking for is no longer available.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/properties" className="btn-primary">Browse Properties</Link><Link href="/" className="btn-outline">Home</Link></div>
    </div></section>
  );
}
