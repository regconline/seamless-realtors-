"use client";
import { useEffect, useRef, useState } from "react";

export default function SafeImage({ src, alt, className = "", eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);
  // An image can fail before React hydrates and attaches onError; catch that case too.
  useEffect(() => { const el = ref.current; if (el && el.complete && el.naturalWidth === 0) setFailed(true); }, [src]);
  if (failed)
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-navy to-navy-600 ${className}`} role="img" aria-label={alt}>
        <svg width="56" height="56" viewBox="0 0 40 40" aria-hidden="true" className="opacity-60">
          <polyline points="4,20 20,6 36,20" fill="none" stroke="#C5A46D" strokeWidth="2" />
          <rect x="9" y="19" width="22" height="16" fill="none" stroke="#C5A46D" strokeWidth="2" />
        </svg>
      </div>
    );
  return (
    <img ref={ref} src={src} alt={alt} className={`object-cover ${className}`} loading={eager ? "eager" : "lazy"} decoding="async"
      // eslint-disable-next-line react/no-unknown-property
      fetchPriority={eager ? "high" : "auto"} onError={() => setFailed(true)} />
  );
}
