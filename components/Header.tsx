"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Properties" },
  { href: "/buy", label: "Buy" },
  { href: "/rent", label: "Rent" },
  { href: "/sell", label: "Sell Your Property" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = path === "/" && !scrolled && !open;
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${overHero ? "bg-transparent" : "bg-white/95 shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur"}`}>
      <div className="wrap flex h-[76px] items-center justify-between">
        <Link href="/" aria-label="Seamless Realtors home"><Logo light={overHero} /></Link>
        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`relative text-[13px] font-medium tracking-wide transition ${overHero ? "text-white/90 hover:text-white" : "text-charcoal/80 hover:text-navy"} ${active(n.href) ? (overHero ? "text-white" : "text-navy") : ""}`}>
              {n.label}
              {active(n.href) && <span className="absolute -bottom-2 left-0 h-px w-full bg-gold" />}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/sell" className={`hidden sm:inline-flex ${overHero ? "btn-gold" : "btn-primary"} !px-5 !py-3`}>List Your Property</Link>
          <button onClick={() => setOpen(!open)} className={`xl:hidden p-2 ${overHero ? "text-white" : "text-navy"}`} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 7h18M3 12h18M9 17h12" />}
            </svg>
          </button>
        </div>
      </div>
      <div className={`xl:hidden overflow-hidden bg-white transition-[max-height] duration-500 ${open ? "max-h-[100vh]" : "max-h-0"}`}>
        <nav className="wrap flex h-[calc(100vh-76px)] flex-col gap-1 py-6" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`border-b border-neutral-100 py-4 font-serif text-2xl ${active(n.href) ? "text-gold-600" : "text-navy"}`}>{n.label}</Link>
          ))}
          <Link href="/sell" className="btn-primary mt-6">List Your Property</Link>
        </nav>
      </div>
    </header>
  );
}
