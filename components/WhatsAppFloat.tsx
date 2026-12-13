"use client";
import { usePathname } from "next/navigation";
import { WhatsApp } from "./Icons";

export default function WhatsAppFloat({ number }: { number: string }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/properties/")) return null;
  const href = `https://wa.me/${number}?text=${encodeURIComponent("Good day, I would like some information about your property services.")}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with Seamless Realtors on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105">
      <WhatsApp className="h-7 w-7" />
    </a>
  );
}
