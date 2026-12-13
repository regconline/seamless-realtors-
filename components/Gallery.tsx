"use client";
import { useCallback, useEffect, useState } from "react";
import SafeImage from "./SafeImage";

export default function Gallery({ images, title }: { images: { url: string; alt: string }[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, go]);
  if (!n) return <SafeImage alt={title} className="aspect-[16/9] w-full" />;
  return (
    <div>
      <div className="grid gap-2 md:grid-cols-[2fr_1fr]">
        <button onClick={() => setOpen(true)} className="img-zoom relative aspect-[16/10] overflow-hidden" aria-label="Open gallery">
          <SafeImage src={images[i].url} alt={images[i].alt} eager className="absolute inset-0 h-full w-full" />
          <span className="absolute bottom-4 right-4 bg-white/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">View {n} photo{n > 1 ? "s" : ""}</span>
        </button>
        <div className="hidden grid-rows-2 gap-2 md:grid">
          {images.slice(1, 3).map((im, k) => (
            <button key={im.url + k} onClick={() => { setI(k + 1); setOpen(true); }} className="img-zoom relative overflow-hidden" aria-label={`Open photo ${k + 2}`}>
              <SafeImage src={im.url} alt={im.alt} className="absolute inset-0 h-full w-full" />
            </button>
          ))}
        </div>
      </div>
      {n > 1 && (
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
          {images.map((im, k) => (
            <button key={im.url + k} onClick={() => setI(k)} className={`relative h-16 w-24 shrink-0 overflow-hidden ${k === i ? "ring-2 ring-gold" : "opacity-70"}`} aria-label={`Show photo ${k + 1}`}>
              <SafeImage src={im.url} alt="" className="absolute inset-0 h-full w-full" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/95" role="dialog" aria-modal="true" aria-label={`${title} photo gallery`}>
          <button onClick={() => setOpen(false)} className="absolute right-5 top-5 p-2 text-white" aria-label="Close gallery">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <button onClick={() => go(-1)} className="absolute left-3 p-3 text-4xl text-white/80 hover:text-white" aria-label="Previous photo">‹</button>
          <img src={images[i].url} alt={images[i].alt} className="max-h-[86vh] max-w-[90vw] object-contain" />
          <button onClick={() => go(1)} className="absolute right-3 p-3 text-4xl text-white/80 hover:text-white" aria-label="Next photo">›</button>
          <p className="absolute bottom-5 text-sm text-white/70">{i + 1} / {n}</p>
        </div>
      )}
    </div>
  );
}
